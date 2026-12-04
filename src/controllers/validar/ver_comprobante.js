const path = require("path");
const fs = require("fs");
const pool = require("../../config/db");

const getComprobante = async (req, res) => {
  try {
    const { id_pago_expediente } = req.params;
    const indiceRaw = req.query.indice ?? req.params.indice ?? 0;
    const indice = Number.parseInt(indiceRaw, 10);

    if (Number.isNaN(indice) || indice < 0) {
      return res.status(400).json({ message: "Índice de comprobante no válido" });
    }

    const consulta = `
      SELECT link_comprobante_expediente
      FROM pagos_expedientes
      WHERE id_pago_expediente = ? AND link_comprobante_expediente IS NOT NULL
    `;

    const [rows] = await pool.query(consulta, [id_pago_expediente]);

    if (rows.length === 0 || !rows[0].link_comprobante_expediente) {
      return res.status(404).json({ message: "Comprobante no encontrado" });
    }

    const rutas = String(rows[0].link_comprobante_expediente)
      .split("|")
      .map((item) => item.trim().replace(/^\/+/, ""))
      .filter(Boolean);

    if (rutas.length === 0 || indice >= rutas.length) {
      return res.status(404).json({ message: "Comprobante no encontrado" });
    }

    const rutaRelativa = rutas[indice];

    // Misma carpeta base que en getDocumento (ajustá los ".." según la ubicación de este archivo)
    const rutaBase = path.resolve(__dirname, "..", "..", "documentos");
    const rutaArchivo = path.resolve(rutaBase, rutaRelativa);

    // Evita salir de la carpeta base si hubiera "../" en el valor guardado
    if (
      !rutaArchivo.startsWith(rutaBase + path.sep) &&
      rutaArchivo !== rutaBase
    ) {
      return res.status(400).json({ message: "Ruta de archivo no válida" });
    }

    if (!fs.existsSync(rutaArchivo)) {
      return res.status(404).json({
        message: "El archivo no existe en el servidor",
      });
    }

    res.setHeader("Content-Type", "application/pdf");
    return res.sendFile(rutaArchivo);
  } catch (error) {
    console.log("Error al intentar ver un comprobante de expediente:", error);
    return res.status(500).json({
      message:
        "Error al intentar ver un comprobante de un expediente, intentelo de nuevo mas tarde",
    });
  }
};

module.exports = getComprobante;