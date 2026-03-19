const path = require("path");
const pool = require("../../config/db");
const { supabase } = require("../../config/supabase");

const getComprobante = async (req, res) => {
  try {
    const { id_pago_expediente } = req.params;

    const consulta = `
      SELECT link_comprobante_expediente
      FROM pagos_expedientes
      WHERE id_pago_expediente = ?
    `;

    const [rows] = await pool.query(consulta, [id_pago_expediente]);

    if (rows.length === 0 || rows[0].link_comprobante_expediente === null) {
      return res.status(404).json({ message: "Comprobante no encontrado" });
    }

    const rutaBucket = rows[0].link_comprobante_expediente; // ej: "asesores/miarchivo.pdf"

    // Creamos URL temporal (firma por 5 minutos)
    const { data, error } = await supabase.storage
      .from("documentos")
      .createSignedUrl(rutaBucket, 300); // 300 segundos = 5 minutos

    if (error) throw error;

    res.json({ url: data.signedUrl });
  } catch (error) {
    console.log("Error al intentar ver un comprobante de expediente: " + error);
    res
      .status(500)
      .json({
        message:
          "Error al intentar ver un comprobante de un expediente, intentelo de nuevo mas tarde",
      });
  }
};

module.exports = getComprobante;
