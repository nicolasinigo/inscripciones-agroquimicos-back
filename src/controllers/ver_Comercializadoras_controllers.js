const pool = require("../config/db");
const { validationResult, param } = require("express-validator");

const getComercializadorasAutorizadasEsteAnio = async (req, res) => {
  try {
    const consulta = `WITH empresas_ordenadas AS (
  SELECT e.*,
  ROW_NUMBER() OVER (PARTITION BY e.id_usuario ORDER BY e.fecha_creacion_empresa DESC) AS rn
  FROM empresas e
  WHERE e.tipo_empresa = 'comercializadora')
  SELECT
  eo.id_empresa,
  eo.nombre_empresa AS nombre,
  eo.tipo_empresa AS tipo,
  eo.subtipo_empresa AS categorias
  FROM empresas_ordenadas eo
  JOIN pagos p ON eo.id_usuario = p.id_usuario
  WHERE p.estado_de_pago = 'aprobado'
  AND eo.rn = 1
  ORDER BY eo.nombre_empresa`;

    const [respuesta] = await pool.query(consulta);

    if (respuesta.length === 0) {
      return res
        .status(404)
        .json({ message: "No se encontraron empresas inscriptas este año" });
    }

    return res.status(200).json(respuesta[0]);
  } catch (error) {
    console.log("Error: " + error);
    return res.status(500).json({
      message:
        "Error al traer las empreas comercializadoras inscriptas este año, intentalo de nuevo mas tarde",
    });
  }
};

//Traer empresas comercializadoras no inscriptas
const getComercializadorasAutorizadasaniosanteriores = async (req, res) => {
  try {
    const consulta = `WITH empresas_ordenadas AS (
  SELECT
    e.*,
    ROW_NUMBER() OVER (
      PARTITION BY e.id_usuario
      ORDER BY e.fecha_creacion_empresa DESC, e.id_empresa DESC
    ) AS rn
  FROM empresas e
  WHERE e.tipo_empresa = 'comercializadora'
)
SELECT
  eo.id_empresa,
  eo.nombre_empresa AS nombre,
  eo.tipo_empresa AS tipo,
  eo.subtipo_empresa AS categoria,
  eo.fecha_creacion_empresa
FROM empresas_ordenadas eo
WHERE eo.rn = 1
  AND NOT EXISTS (
    SELECT 1
    FROM pagos p
    WHERE p.id_usuario = eo.id_usuario)
ORDER BY eo.nombre_empresa;`;

    const [respuesta] = await pool.query(consulta);

    if (respuesta.length === 0) {
      return res.status(404).json({
        message:
          "No se encontraron empresas comercializadoras no inscriptas este año",
      });
    }

    return res.status(200).json(respuesta[0]);
  } catch (error) {
    console.log("Error: " + error);
    return res.status(500).json({
      message:
        "Error al traer todas las empresas comercializadoras no inscriptas este año intentalo de nuevo mas tarde",
    });
  }
};

const getInfoEmpresaComercializadora = async (req, res) => {
  const id_empresa = req.params;

  const consultaEmpresa = ` SELECT 
      id_empresa,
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

  if (respuestAsesores === 0) {
    return res
      .status(404)
      .json({ message: "No se encontraron asesores para esta empresa" });
  }

  return res.status(200).json({
    empresa: respuestaEmpresa[0],
    asesores: respuestAsesores,
  });
};

module.exports = {
  getComercializadorasAutorizadasEsteAnio,
  getComercializadorasAutorizadasaniosanteriores,
  getInfoEmpresaComercializadora,
};
