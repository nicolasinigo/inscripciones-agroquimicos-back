const pool = require("../config/db");

const getInfoEmpresaComercializadora = async (req, res) => {
  const id_empresa = req.params.id_empresa;

  const consultaEmpresa = ` SELECT 
      id_empresa,
      id_usuario,
      nombre_empresa,
      tipo_empresa,
      subtipo_empresa,
      tipo_maquinaria,
      cuit_empresa,
      domicilio_legal_empresa,
      domicilio_real_empresa,
      localidad_empresa,
      departamento_empresa,
      provincia_empresa,
      telefono_empresa,
      email_empresa,
      titular_empresa,
      dni_titular,
      domicilio_titular,
      localidad_titular,
      departamento_titular,
      provincia_titular,
      telefono_titular,
      email_titular
      FROM empresas
      WHERE id_empresa = ?`;

  const [respuestaEmpresa] = await pool.query(consultaEmpresa, [id_empresa]);

  if (respuestaEmpresa.length === 0) {
    return res
      .status(404)
      .json({ message: "No se encontro la empresa que seleccionaste" });
  }

  const consultaAsesores = `SELECT
  a.id_asesor,
  a.nombre_y_apellido_asesor,
  a.numero_matricula_asesor,
  a.telefono_asesor,
  a.email_asesor,
  a.titulo_asesor,
  ae.hora_desde,
  ae.hora_hasta,
  ae.id_asesor_empresa,
  GROUP_CONCAT(
    DISTINCT d.dia
    ORDER BY FIELD(d.dia,
      'lunes','martes','miércoles','jueves','viernes','sábado','domingo'
    )
    SEPARATOR '-'
  ) AS dias
FROM asesores a
JOIN asesor_empresa ae ON a.id_asesor = ae.id_asesor
LEFT JOIN dias d ON d.id_asesor_empresa = ae.id_asesor_empresa AND d.estado_dia = 1
WHERE ae.id_empresa = ?
GROUP BY ae.id_asesor_empresa
ORDER BY a.nombre_y_apellido_asesor;`;

  const [respuestAsesores] = await pool.query(consultaAsesores, [id_empresa]);

  if (!respuestAsesores || respuestAsesores.length === 0) {
    return res
      .status(404)
      .json({ message: "No se encontraron asesores para esta empresa" });
  }

  return res.status(200).json({
    empresa: respuestaEmpresa[0],
    asesores: respuestAsesores,
  });
};

const getAllEmpresas = async (req, res) => {
  const current_year = new Date().getFullYear();

  try {
    const consulta = `SELECT 
        e.id_empresa,
        e.nombre_empresa
    FROM empresas e
    JOIN pagos p ON p.id_usuario = e.id_usuario 
    WHERE e.fecha_creacion_empresa >= CONCAT(?, '-03-01')
    AND e.fecha_creacion_empresa < CONCAT(? + 1, '-03-01')
    AND p.fecha_creacion_pago >= CONCAT(?, '-03-01')
    AND p.fecha_creacion_pago < CONCAT(? + 1, '-03-01')
    AND p.estado_de_pago = "aprobado"
    ORDER BY p.fecha_creacion_pago desc`;

    const [respuesta] = await pool.query(consulta, [
      current_year,
      current_year,
      current_year,
      current_year,
    ]);

    if (respuesta.length === 0) {
      return res
        .status(404)
        .json({ message: "No se encontraron empresas comercializadoras" });
    }
    return res.status(200).json(respuesta);
  } catch (error) {
    console.log("Error al traer las empresas comercializadoras: " + error);
    return res.status(500).json({
      message:
        "Error al traer las empresas comercializadoras, intentelo de nuevo mas tarde",
    });
  }
};

module.exports = {
  getInfoEmpresaComercializadora,
  getAllEmpresas,
};
