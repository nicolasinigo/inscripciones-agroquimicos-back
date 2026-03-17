const pool = require("../config/db");

const getHistorial = async (req, res) => {
  try {
    const { id_usuario } = req.params;

    const consulta = `
  SELECT 
      YEAR(p.fecha_creacion_pago) AS anio,
      ae.id_asesor,
      a.nombre_y_apellido_asesor AS nombre_asesor
    FROM pagos p 
    JOIN usuarios u ON p.id_usuario = u.id_usuario
    JOIN empresas e ON e.id_usuario = u.id_usuario
    JOIN asesor_empresa ae ON ae.id_empresa = e.id_empresa
    JOIN asesores a ON a.id_asesor = ae.id_asesor
    WHERE u.id_usuario = ?
    AND p.estado_de_pago = 'aprobado'
	AND YEAR(p.fecha_creacion_pago) = YEAR(e.fecha_creacion_empresa)
    ORDER BY p.fecha_creacion_pago DESC`;

    const [rows] = await pool.query(consulta, [id_usuario]);

    // if (rows.length === 0) {
    //   return res.status(404).json({
    //     message: "No se encontraron inscripciones para este usuario",
    //   });
    // }

    return res.status(200).json(rows);
  } catch (error) {
    console.log("Error al traer el historial de inscripciones: ", error);
    return res.status(500).json({
      message:
        "Error al traer el historial de inscripciones, intentalo de nuevo mas tarde",
    });
  }
};

module.exports = { getHistorial };
