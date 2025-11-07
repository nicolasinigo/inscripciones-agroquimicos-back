const pool = require("../config/db");

// Verificacion si el usuario tiene autorizaciones este año
const verificarAutorizacion = async (req, res) => {

  const id_usuario = req.params.id;

  try {
    const consulta = `
      SELECT COUNT(*) AS cantidad 
      FROM autorizaciones a 
      JOIN empresas e ON a.id_empresa = e.id_empresa
      WHERE e.id_usuario = ? 
      AND YEAR(a.fecha_creacion_autorizacion) = YEAR(CURDATE())
    `;

    const [rows] = await pool.query(consulta, [id_usuario]);
    const tieneAutorizacion = rows[0].cantidad > 0;

    res.status(200).json({ tieneAutorizacion });
  } catch (error) {
    console.error("Error al verificar autorizaciones:", error);
    res.status(500).json({ message: "Error en el servidor" });
  }
};

//  Verificacion de documentos y comprobantes pagados
const verificarPagos = async (req, res) => {
  const id_usuario = req.params.id;

  try {
    const consulta = `
      SELECT COUNT(*) AS pendientes
      FROM comprobantes c
      JOIN documentos d ON d.id_documento = c.id_documento
      JOIN autorizaciones a ON d.id_autorizacion = a.id_autorizacion
      JOIN empresas e ON a.id_empresa = e.id_empresa
      WHERE e.id_usuario = ?
        AND (c.estado_comprobante != 1 OR d.estado_documento != 1)
    `;

    const [rows] = await pool.query(consulta, [id_usuario]);
    const pagosCompletos = rows[0].pendientes === 0;

    res.status(200).json({ pagosCompletos });
  } catch (error) {
    console.error("Error al verificar pagos:", error);
    res.status(500).json({ message: "Error en el servidor" });
  }
};

module.exports = { verificarAutorizacion, verificarPagos };
