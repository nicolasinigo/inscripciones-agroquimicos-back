const { supabase } = require("../../config/supabase");
const pool = require("../../config/db");
const path = require("path");
const fs = require("fs");

const getDocumento = async (req, res) => {
  try {
    const { id_documento } = req.params;

    // Buscamos el documento en la DB
    const consulta = `SELECT link_documento FROM documentos WHERE id_documento = ?`;
    const [rows] = await pool.query(consulta, [id_documento]);

    if (rows.length === 0) {
      return res.status(404).json({ message: "Documento no encontrado" });
    }

    const rutaDocumento = rows[0].link_documento; // ej: "asesores/miarchivo.pdf"

    if (!rutaDocumento) {
      return res.status(404).json({
        message: "El documento no tiene una ruta registrada",
      });
    }

    // Ruta de la carpeta documentos
    const rutaBase = path.join(__dirname, "..", "..", "documentos");

    // Ruta completa del archivo
    const rutaArchivo = path.join(
      rutaBase,
      rutaDocumento
    );

    // Verificar que exista
    if (!fs.existsSync(rutaArchivo)) {
      return res.status(404).json({
        message: "El archivo no existe en el servidor",
      });
    }

    // Enviar PDF
    res.setHeader("Content-Type", "application/pdf");

    res.sendFile(rutaArchivo);

  } catch (err) {
    console.error("❌ Error al obtener documento:", err);
    res.status(500).json({ message: "Error interno del servidor" });
  }
};

module.exports = getDocumento;
