const path = require("path");
const pool = require("../../config/db"); // ajustá según tu config

const getDocumento = async (req, res) => {
  try {
    const { id_documento } = req.params;

    const consulta = `SELECT link_documento FROM documentos WHERE id_documento = ?`;

    const [rows] = await pool.query(consulta, [id_documento]);

    if (rows.length === 0) {
      return res.status(404).json({ message: "Documento no encontrado" });
    }

    const rutaArchivo = path.join(
      __dirname,
      "..",
      "..",
      rows[0].link_documento
    );

    console.log(rows[0].link_documento);

    // Enviar archivo directamente
    res.sendFile(rutaArchivo, (err) => {
      if (err) {
        console.error(err);
        res.status(500).json({ message: "Error al enviar el archivo" });
      }
    });
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: "Error interno del servidor" });
  }
};

module.exports = getDocumento;
