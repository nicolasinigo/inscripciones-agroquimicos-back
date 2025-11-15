const pool = require("../config/db");

const estadoUsuario = async (req, res) => {
  try {
    const id_usuario = req.params.id_usuario;
    if (!id_usuario) {
      return res
        .status(400)
        .json({ message: "Falta id_usuario en los parámetros" });
    }

    const currentYear = new Date().getFullYear();

    // Buscamos pagos aprobados que pertenezcan al año actual.
    // Consideramos tanto fecha_vencimiento_pago como fecha_creacion_pago
    // para cubrir ambos posibles criterios.
    const consultaPagoAprobadoEsteAnio = `
      SELECT 1
      FROM pagos
      WHERE id_usuario = ?
        AND estado_de_pago = 'aprobado'
        AND (
          YEAR(fecha_vencimiento_pago) = ?
          OR YEAR(fecha_creacion_pago) = ?
        )
      LIMIT 1
    `;

    const [rows] = await pool.query(consultaPagoAprobadoEsteAnio, [
      id_usuario,
      currentYear,
      currentYear,
    ]);

    const pagosCompletos = rows.length > 0;

    return res.status(200).json({ pagosCompletos });
  } catch (error) {
    console.error("Error al verificar pagos:", error);
    return res.status(500).json({ message: "Error en el servidor" });
  }
};

module.exports = { estadoUsuario };
