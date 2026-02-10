const { supabase } = require("../../config/supabase");
const pool = require("../../config/db");

const getDocumento = async (req, res) => {
  try {
    const { id_documento } = req.params;

    // Buscamos el documento en la DB
    const consulta = `SELECT link_documento FROM documentos WHERE id_documento = ?`;
    const [rows] = await pool.query(consulta, [id_documento]);

    if (rows.length === 0) {
      return res.status(404).json({ message: "Documento no encontrado" });
    }

    const rutaBucket = rows[0].link_documento; // ej: "asesores/miarchivo.pdf"

    // Creamos URL temporal (firma por 5 minutos)
    const { data, error } = await supabase.storage
      .from("documentos")
      .createSignedUrl(rutaBucket, 300); // 300 segundos = 5 minutos

    if (error) throw error;

    res.json({ url: data.signedUrl });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Error interno del servidor" });
  }
};

module.exports = getDocumento;
