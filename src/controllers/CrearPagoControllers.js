const pool = require("../config/db");

const crearPago = async (req, res) => {
  try {
    const { id_usuario, id_empleado, monto_pago, fecha_vencimiento_pago } =
      req.body;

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

    const consultaNombre = `SELECT
    nombre_usuario
    FROM usuarios
    WHERE id_usuario = ?`;

    const [rowNombre] = await pool.query(consultaNombre, [id_usuario]);

    const nombre_usuario = rowNombre[0].nombre_usuario;

    const id_pago = response.insertId

    const consultaMovimiento = `INSERT INTO movimientos_empleados (
    id_empleado,
    tipo_entidad,
    accion_realizada,
    id_entidad
    ) VALUES (?,?,?,?)`;

    const [rows] = await pool.query(consultaMovimiento, [
      id_empleado,
      "pago",
      `Pago creado al usuario ${nombre_usuario}`,
      id_pago,
    ]);

    if (rows.affectedRows === 0) {
      return res.status(400).json({ message: "Error al crear el movimiento" });
    }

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
