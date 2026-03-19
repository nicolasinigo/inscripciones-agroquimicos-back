const pool = require("../../../config/db");

const editarPago = async (req, res) => {
  const { id_pago } = req.params;
  const {
    monto_pago,
    estado_de_pago,
    id_empleado,
    nombre_usuario,
    motivo_cambio_pago,
  } = req.body;

  const connection = await pool.getConnection();

  try {
    await connection.beginTransaction();

    const consulta = `UPDATE pagos
    SET 
    monto_pago = ?,
    estado_de_pago = ?,
    motivo_cambio_pago = ?
    WHERE id_pago = ?`;

    const [rows] = await connection.query(consulta, [
      monto_pago,
      estado_de_pago,
      motivo_cambio_pago,
      id_pago,
    ]);

    const consultaMovimiento = `INSERT INTO movimientos_empleados (
    id_empleado,
    tipo_entidad,
    accion_realizada,
    id_entidad
    ) VALUES (?,?,?,?)`;

    const [rowsMovmiento] = await connection.query(consultaMovimiento, [
      id_empleado,
      "pago",
      `Se edito el pago del usuario ${nombre_usuario}`,
      id_pago,
    ]);

    if (rowsMovmiento.affectedRows === 0) {
      return res.status(400).json({ message: "Error al crear el movimiento" });
    }

    if (rows.affectedRows === 0) {
      return res.status(400).json({ message: "Error al editar el pago" });
    }

    return res.status(200).json({ message: "Usuario editado con exito" });
  } catch (error) {
    await connection.rollback();
    console.log("Error al editar el pago: " + error);
    return res.status(500).json({
      message: "Error al editar el pago intentelo de nuevo mas tarde",
    });
  } finally {
    connection.release(); // MUY importante
  }
};

const desactivarPago = async (req, res) => {
  const { id_pago } = req.params;
  const { id_empleado, nombre_usuario } = req.body;

  const connection = await pool.getConnection();

  try {
    await connection.beginTransaction();

    const consulta = `UPDATE pagos
        SET estado_pago = 0
        WHERE id_pago = ?`;

    const [rows] = await connection.query(consulta, [id_pago]);

    const consultaMovimiento = `INSERT INTO movimientos_empleados (
    id_empleado,
    tipo_entidad,
    accion_realizada,
    id_entidad
    ) VALUES (?,?,?,?)`;

    const [rowsMovmiento] = await connection.query(consultaMovimiento, [
      id_empleado,
      "pago",
      `Se desactivo el pago del usuario ${nombre_usuario}`,
      id_pago,
    ]);

    if (rowsMovmiento.affectedRows === 0) {
      return res.status(400).json({ message: "Error al crear el movimiento" });
    }

    if (rows.affectedRows === 0) {
      return res
        .status(400)
        .json({ message: "Error al intentar desactivar el pago" });
    }

    return res.status(200).json({ message: "Pago desactivado con exito" });
  } catch (error) {
    await connection.rollback();
    console.log("Error al eliminar un pago: " + error);
    return res.status(500).json({
      message: "Error al desactivar un pago, intentelo de nuevo mas tarde",
    });
  } finally {
    connection.release(); // MUY importante
  }
};

const activarPago = async (req, res) => {
  const { id_pago } = req.params;
  const { id_empleado, nombre_usuario } = req.body;

  const connection = await pool.getConnection();

  try {
    await connection.beginTransaction();

    const consulta = `UPDATE pagos
        SET estado_pago = 1
        WHERE id_pago = ? `;

    const [rows] = await pool.query(consulta, [id_pago]);

    const consultaMovimiento = `INSERT INTO movimientos_empleados (
    id_empleado,
    tipo_entidad,
    accion_realizada,
    id_entidad
    ) VALUES (?,?,?,?)`;

    const [rowsMovmiento] = await connection.query(consultaMovimiento, [
      id_empleado,
      "pago",
      `Se activo el pago del usuario ${nombre_usuario}`,
      id_pago,
    ]);

    if (rowsMovmiento.affectedRows === 0) {
      return res.status(400).json({ message: "Error al crear el movimiento" });
    }

    if (rows.affectedRows === 0) {
      return res.status(400).json({ message: "Error al actualizar el pago" });
    }

    return res.status(200).json({ message: "Pago activado con exito" });
  } catch (error) {
    await connection.rollback();
    console.log("Error al activar el pago: " + error);
    return res.status(500).json({
      message: "Error al activar un pago, intentelo de nuevo mas tarde",
    });
  } finally {
    connection.release(); // MUY importante
  }
};

module.exports = {
  editarPago,
  desactivarPago,
  activarPago,
};
