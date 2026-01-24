const pool = require("../../config/db");

const sesionExpirada = async (req, res) => {
  const { id_usuario } = req.params;
  let sesion_expirada = false;

  try {
    const consulta = `
        SELECT id_usuario
        FROM usuarios
        WHERE id_usuario = ?`;

    const [rows] = await pool.query(consulta, [id_usuario]);

    if (rows.length === 0) {
      sesion_expirada = true;
    } else {
      sesion_expirada = false;
    }

    return res.status(200).json(sesion_expirada);
  } catch (error) {
    console.log("Error al validar la sesion expirada: " + error);
    return res
      .status(500)
      .json({ message: "Error al validar la sesion expirada" });
  }
};

module.exports = sesionExpirada;
