const pool = require("../config/db");

const getHistorial = async (req, res) => {
  try {
    const { id_usuario } = req.params;

    const consulta = `
      SELECT 
      YEAR(p.fecha_creacion_pago) AS anio
    FROM pagos p 
    JOIN usuarios u ON p.id_usuario = u.id_usuario
    WHERE u.id_usuario = 3
    AND p.estado_de_pago = 'aprobado'
    AND YEAR(p.fecha_creacion_pago) = YEAR(u.fecha_creacion_usuario)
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
