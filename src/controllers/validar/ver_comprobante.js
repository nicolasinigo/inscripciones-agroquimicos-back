const path = require("path");
const pool = require("../../config/db");

const getComprobante = async (req, res) => {
  try {
    const { id_pago_expediente } = req.params;
    console.log(id_pago_expediente);
    
    const consulta = `
      SELECT link_comprobante_expediente
      FROM pagos_expedientes
      WHERE id_pago_expediente = ?
    `;

    const [rows] = await pool.query(consulta, [id_pago_expediente]);

    if (rows.length === 0 || rows[0].link_comprobante_expediente === null) {
      return res.status(404).json({ message: "Comprobante no encontrado" });
    }

    const rutaArchivo = path.join(
      __dirname,
      "..",
      "..",
      rows[0].link_comprobante_expediente
    );

    res.sendFile(rutaArchivo, (err) => {
      if (err) {
        console.error(err);
        res.status(500).json({ message: "Error al enviar el comprobante" });
      }
    });
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: "Error interno del servidor" });
  }
};

module.exports = getComprobante;
