const pool = require("../config/db");

const crearPago = async (req, res) => {
  console.log(req.body);
  try {
    const { id_usuario, monto_pago, fecha_vencimiento_pago } = req.body;

    const consulta = `
      INSERT INTO pagos (id_usuario, monto_pago, estado_de_pago, fecha_vencimiento_pago)
      VALUES (?, ?, ?, ?)
    `;

    const [response] = await pool.query(consulta, [
      id_usuario,
      monto_pago,
      "impago",
      fecha_vencimiento_pago,
    ]);

    if (response.affectedRows === 0) {
      return res.status(400).json({ error: "No se pudo crear el pago" });
    }

    res.status(201).json({ message: "Pago creado exitosamente" });
  } catch (error) {
    console.error("Error al crear el pago:", error);
    res.status(500).json({ error: "Error al crear el pago" });
  }
};

module.exports = { crearPago };
