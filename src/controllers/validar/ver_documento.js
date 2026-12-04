const pool = require("../../config/db");
const path = require("path");
const fs = require("fs");

const getDocumento = async (req, res) => {
  try {
    const { id_documento } = req.params;
    const indiceRaw = req.query.indice ?? req.params.indice ?? 0;
    const indice = Number.parseInt(indiceRaw, 10);

    if (Number.isNaN(indice) || indice < 0) {
      return res.status(400).json({ message: "Índice de documento no válido" });
    }

    // Buscamos el documento en la DB
    const consulta = `SELECT link_documento FROM documentos WHERE id_documento = ?`;
    const [rows] = await pool.query(consulta, [id_documento]);

    if (rows.length === 0) {
      return res.status(404).json({ message: "Documento no encontrado" });
    }

    const rawLink = rows[0].link_documento; // ej: "comprobantes/a.pdf" o "comprobantes/a.pdf|comprobantes/b.pdf"

    if (!rawLink) {
      return res.status(404).json({
        message: "El documento no tiene una ruta registrada",
      });
    }

    const rutas = String(rawLink)
      .split("|")
      .map((item) => item.trim().replace(/^\/+/, ""))
      .filter(Boolean);

    if (rutas.length === 0 || indice >= rutas.length) {
      return res.status(404).json({
        message: "El comprobante o documento solicitado no existe",
      });
    }

    const rutaDocumento = rutas[indice];

    // Ruta de la carpeta documentos
    const rutaBase = path.resolve(__dirname, "..", "..", "documentos");

    // Ruta completa del archivo
    const rutaArchivo = path.resolve(rutaBase, rutaDocumento);

    // Evita salir de la carpeta base si hubiera "../"
    if (
      !rutaArchivo.startsWith(rutaBase + path.sep) &&
      rutaArchivo !== rutaBase
    ) {
      return res.status(400).json({ message: "Ruta de archivo no válida" });
    }

    // Verificar que exista
    if (!fs.existsSync(rutaArchivo)) {
      return res.status(404).json({
        message: "El archivo no existe en el servidor",
      });
    }

    // Enviar PDF
    res.setHeader("Content-Type", "application/pdf");
    return res.sendFile(rutaArchivo);
  } catch (err) {
    console.error("Error en getDocumento:", err);
    return res.status(500).json({ message: "Error interno del servidor" });
  }
};

module.exports = getDocumento;