const pool = require("../config/db");

//Consulta para traer los asesores inscriptos
const verAsesoresInscriptos = async (req, res) => {
  try {
    const consulta = `
           WITH asesores_ordenados AS (
  SELECT
    a.*,
    ROW_NUMBER() OVER (PARTITION BY a.id_usuario ORDER BY a.fecha_creacion_asesor DESC) AS rn
  FROM asesores a
)
SELECT
  ao.id_asesor,
  ao.nombre_y_apellido_asesor AS nombre,
  ao.numero_matricula_asesor AS matricula,
  ao.telefono_asesor AS telefono,
  ao.email_asesor AS email,
  ao.titulo_asesor AS titulo,
  ao.fecha_creacion_asesor
FROM asesores_ordenados ao
JOIN pagos p ON ao.id_usuario = p.id_usuario
WHERE p.estado_de_pago = 'aprobado'
  AND ao.rn = 1
ORDER BY ao.nombre_y_apellido_asesor;
   `;

    const [respuesta] = await pool.query(consulta);

    if (respuesta.length === 0) {
      return res
        .status(404)
        .json({ message: "No se encontraron asesores inscriptos" });
    }

    return res.status(200).json(respuesta);
  } catch (error) {
    console.log("Error: " + error);
    return res.status(500).json({
      message:
        "Error al traer los asesores inscriptos, intentelo de nuevo mas tarde",
    });
  }
};

//Consulta para traer los asesores no inscriptos
const verAsesoresNoInscriptos = async (req, res) => {
  try {
    const consulta = `
          WITH asesores_ordenados AS (
  SELECT
    a.*,
    ROW_NUMBER() OVER (
      PARTITION BY a.id_usuario
      ORDER BY a.fecha_creacion_asesor DESC, a.id_asesor DESC
    ) AS rn
  FROM asesores a
)
SELECT
  ao.id_asesor,
  ao.nombre_y_apellido_asesor AS nombre,
  ao.numero_matricula_asesor AS matricula,
  ao.telefono_asesor AS telefono,
  ao.email_asesor AS email,
  ao.titulo_asesor AS titulo,
  ao.fecha_creacion_asesor
FROM asesores_ordenados ao
WHERE
  -- mostrar si NO existe un pago APROBADO para ese id_usuario
 NOT EXISTS (
    SELECT 1
    FROM pagos p
    WHERE p.id_usuario = ao.id_usuario
      AND p.estado_de_pago = 'aprobado'
  )
ORDER BY ao.nombre_y_apellido_asesor;`;

    const [respuesta] = await pool.query(consulta);

    if (respuesta.length === 0) {
      return res
        .status(404)
        .json({ message: "No se encontraron asesores no inscriptos" });
    }

    return res.status(200).json(respuesta);
  } catch (error) {
    console.log("Error: " + error);
    return res.status(500).json({
      message:
        "Error al traer los asesores no inscriptos intentelo de nuevo mas tarde",
    });
  }
};

//trae la informacion de un asesor y sus empresas
const infoAsesor = async (req, res) => {
  try {
    const { id_asesor } = req.params;

    const consultaAsesor = `SELECT
    a.id_asesor,
    a.id_usuario,
    a.nombre_y_apellido_asesor,
    a.dni_asesor,
    a.telefono_asesor,
    a.email_asesor,
    a.domicilio_asesor,
    a.titulo_asesor,
    a.numero_matricula_asesor,
    a.titulo_otorgado_asesor
    FROM asesores a
    WHERE id_asesor = ?`;

    const [respuestaAsesor] = await pool.query(consultaAsesor, [id_asesor]);

    if (respuestaAsesor.length === 0) {
      return res
        .status(404)
        .json({ message: "No se encontro info de este asesor" });
    }

    const consultaEmpresa = `SELECT
    e.id_empresa,
    e.tipo_empresa,
    e.subtipo_empresa,
    e.nombre_empresa,
    e.domicilio_legal_empresa,
    e.localidad_empresa,
    e.departamento_empresa,
    e.provincia_empresa,
    e.telefono_empresa,
    e.email_empresa,
    e.titular_empresa,
    e.domicilio_titular,
    e.localidad_titular,
    e.departamento_titular,
    e.provincia_titular,
    e.telefono_titular,
    e.email_titular,
    ae.id_asesor_empresa,
    ae.hora_desde,
    ae.hora_hasta,
    GROUP_CONCAT(
    DISTINCT d.dia
    ORDER BY FIELD(d.dia,
      'lunes','martes','miércoles','jueves','viernes','sábado','domingo'
    )
    SEPARATOR '-'
  ) AS dias
   FROM empresas e
   JOIN asesor_empresa ae ON e.id_empresa = ae.id_empresa
   LEFT JOIN dias d ON d.id_asesor_empresa = ae.id_asesor_empresa AND d.estado_dia = 1
    WHERE ae.id_asesor = ?
    GROUP BY ae.id_asesor_empresa
    ORDER BY e.nombre_empresa;`;

    const [respuestaEmpresas] = await pool.query(consultaEmpresa, [id_asesor]);

    if (respuestaEmpresas.length === 0) {
      return res.status(404).json({
        message: "No se encontraron empresas asociadas a este asesor",
      });
    }

    return res.status(200).json({
      asesor: respuestaAsesor[0],
      empresas: respuestaEmpresas,
    });
  } catch (error) {
    console.log("Error: " + error);
    return res.status(500).json({
      message:
        "Error al traer la info de un asesor intentelo de nuevo mas tarde",
    });
  }
};

module.exports = {
  verAsesoresInscriptos,
  verAsesoresNoInscriptos,
  infoAsesor,
};
