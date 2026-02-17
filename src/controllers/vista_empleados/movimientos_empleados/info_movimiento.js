const pool = require("../../../config/db");

const getInfoDocumento = async (req, res) => {
  const { id_documento } = req.params;

  try {
    //Falta probar el monto
    const consulta = `SELECT
    d.nombre_documento,
    e.nombre_empresa,
    e.id_usuario,
     p.monto_pago,
    DATE_FORMAT(me.fecha_creacion_movimiento_empleado, '%d/%m/%Y %H:%i') AS fecha_creacion,
    d.estado_revision_documento,
    (
    SELECT 
        count(*) AS veces
    FROM movimientos_empleados me
    JOIN documentos d ON me.id_entidad = d.id_documento  
    WHERE accion_realizada = "documento-rechazado" 
    AND id_documento = ?
    ) AS cantidad_rechazos,
    (    SELECT 
        d.comentario_documento AS ultimo_comentario 
    FROM movimientos_empleados me
    JOIN documentos d ON me.id_entidad = d.id_documento
    WHERE accion_realizada = "documento-rechazado" 
    AND id_documento = ?
    LIMIT 1
    ) AS ultimo_comentario
    FROM movimientos_empleados me
    JOIN documentos d ON d.id_documento = me.id_entidad
    JOIN autorizaciones a ON a.id_autorizacion= d.id_autorizacion
    JOIN empresas e ON e.id_empresa = a.id_empresa
	LEFT JOIN pagos p ON p.id_usuario = e.id_usuario
    WHERE d.id_documento = ?
    LIMIT 1;`;

    const [rows] = await pool.query(consulta, [
      id_documento,
      id_documento,
      id_documento,
    ]);

    return res.status(200).json(rows[0]);
  } catch (error) {
    console.log(
      "Error al traer la info de un documento por movmiento: " + error
    );
    return (
      res.status(500),
      json({
        message:
          "Error al traer la info de un documento por movimientos, intentelo de nuevo mas tarde",
      })
    );
  }
};

const getInfoUsuario = async (req, res) => {
  const { id_usuario } = req.params;

  try {
    const consulta = `SELECT
    email_usuario,
    nombre_usuario,
    estado_usuario
    FROM usuarios
    WHERE id_usuario = ?`;

    const [rows] = await pool.query(consulta, [id_usuario]);

    if (rows.length === 0) {
      return res
        .status(404)
        .json({ message: "No se encontro el usuario o esta eliminado" });
    }

    return res.status(200).json(rows[0]);
  } catch (error) {
    console.log(
      "Error al traer la info de un usuario por movimiento: " + error
    );
    return res.status(500).json({
      message:
        "Error al traer la info de un usuario por movimiento, intentelo de nuevo mas tarde",
    });
  }
};

const getInfoCurso = async (req, res) => {
  const { id_curso } = req.params;

  try {
    const consulta = `SELECT
    nombre_curso,
    link_imagen_curso,
    descripcion_curso,
    duracion_curso,
    modalidad_curso,
    DATE_FORMAT(fecha_inicio_curso, '%Y-%m-%d') AS fecha_inicio_curso,
    estado_curso
    FROM cursos
    WHERE id_curso = ?
    `;
    const [rows] = await pool.query(consulta, [id_curso]);

    if (rows.length === 0) {
      return res
        .status(404)
        .json({ message: "No se encontro el curso que intenta buscar" });
    }

    return res.status(200).json(rows[0]);
  } catch (error) {
    console.log("Error al traer la info de un curso por movimiento: " + error);
    return res.status(500).json({
      message:
        "Error la traer la info de un curso por movimiento, intentalo de nuevo mas tarde",
    });
  }
};

module.exports = {
  getInfoDocumento,
  getInfoUsuario,
  getInfoCurso,
};
