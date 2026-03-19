const pool = require("../config/db");
const path = require("path");

//traer expedientes
const traerExpedientes = async (req, res) => {
  try {
    const { id_empresa } = req.params;

    const consultaExpediente = `SELECT 
    e.numero_expediente AS numero,
    e.codigo_expediente AS codigo,
    e.letra,
    e.anio
    FROM expedientes e 
    join pagos_expedientes pe ON e.id_expediente = pe.id_expediente
    WHERE e.id_empresa = ?  and notificar = 1 and pe.estado_de_pago_expediente = 'notificación'`;

    const [respuestaExpediente] = await pool.query(consultaExpediente, [
      id_empresa,
    ]);

    // if (respuestaExpediente.length === 0) {
    //   return res.status(404).json({
    //     message: "No se encontraron expedientes asociados a esta empresa",
    //   });
    // }
    return res.status(200).json(respuestaExpediente);
  } catch (error) {
    console.log("Error al traer los expedientes: " + error);
    return res.status(500).json({
      message:
        "Ocurrio un error al traer los expedientes, intentelo nuevamente mas tarde",
    });
  }
};

//traer expedientes impagos
const traerExpedientesImpagos = async (req, res) => {
  try {
    const { id_empresa } = req.params;

    const consulta = `SELECT
              e.id_expediente,
              pe.id_pago_expediente,
              pe.monto_pago_expediente AS monto,
              pe.fecha_creacion_pago_expediente AS fecha_emision,
              pe.fecha_vencimiento_pago_expediente AS fecha_vencimiento,
              pe.estado_de_pago_expediente AS estado
          FROM expedientes e
          JOIN pagos_expedientes pe ON e.id_expediente = pe.id_expediente
          WHERE e.id_empresa=? and pe.estado_de_pago_expediente="impago"`;

    const [respuesta] = await pool.query(consulta, [id_empresa]);

    // if (respuesta.length === 0) {
    //   return res.status(404).json({
    //     message: "No se encontraron expedientes impagos para esta empresa",
    //   });
    // }

    return res.status(200).json(respuesta);
  } catch (error) {
    console.log("Error al traer los expedientes impagos: " + error);
    return res.status(500).json({
      message:
        "Error al traer los expedientes impagos intentelo nuevamente mas tarde",
    });
  }
};

//traer expedientes pagados o en revision
const traerExpedientesPagados = async (req, res) => {
  try {
    const { id_empresa } = req.params;

    const consulta = `SELECT
              e.id_expediente,
              e.numero_expediente,
              e.codigo_expediente,
              e.letra,
              e.anio,
              pe.id_pago_expediente,
              pe.monto_pago_expediente AS monto,
              pe. estado_de_pago_expediente AS estado,
              pe. fecha_creacion_pago_expediente AS fecha_emision,
              pe.fecha_vencimiento_pago_expediente AS fecha_vencimiento 
          FROM expedientes e
          JOIN pagos_expedientes pe ON e.id_expediente = pe.id_expediente
          WHERE e.id_empresa=? AND pe.estado_de_pago_expediente = "en revision" 
          ORDER BY pe.estado_de_pago_expediente = "aprobado" DESC`;

    const [respuesta] = await pool.query(consulta, [id_empresa, "en revision"]);

    // if (respuesta.length === 0) {
    //   return res.status(404).json({
    //     message:
    //       "No se encontraron expedientes pagados o en revision para esta empresa",
    //   });
    // }

    return res.status(200).json(respuesta);
  } catch (error) {
    console.log("Error al traer los expedientes pagados: " + error);
    return res.status(500).json({
      message:
        "Error al traer los expedientes pagados o en revision intentelo nuevamente mas tarde",
    });
  }
};

//traer expedientes rechazados
const traerExpedientesRechazados = async (req, res) => {
  try {
    const { id_empresa } = req.params;

    const consulta = `SELECT 
    e.id_expediente,
    pe.id_pago_expediente,
    pe.monto_pago_expediente AS monto,
    pe.fecha_creacion_pago_expediente AS fecha_emision,
    pe.fecha_vencimiento_pago_expediente AS fecha_vencimiento,
    pe.comentario_pago_expediente AS asunto
    FROM expedientes e
    JOIN pagos_expedientes pe ON e.id_expediente = pe.id_expediente
    WHERE e.id_empresa = ? AND pe.estado_de_pago_expediente = ?`;

    const [respuesta] = await pool.query(consulta, [id_empresa, "rechazado"]);

    // if (respuesta.length === 0) {
    //   return res.status(404).json({
    //     message: "No se encontraron expedientes rechazados para esta empresa",
    //   });
    // }

    return res.status(200).json(respuesta);
  } catch (error) {
    console.log("Error al traer los expedientes rechazados: " + error);
    return res.status(500).json({
      message:
        "Error al intentar traer los expedientes rechazados intentalo de nuevo mas tarde",
    });
  }
};

//registrar pago de expediente
const registrarPagoExpediente = async (req, res) => {
  try {
    const { id_expediente } = req.body;

    // ✅ Verificar archivo
    if (!req.file) {
      return res.status(400).json({ message: "Debe adjuntar un comprobante" });
    }

    const ruta = req.supabaseData.rutaBucket; // ruta interna en el bucket
    const nombre_archivo = req.supabaseData.fileName; // nombre limpio del archivo

    // ✅ Primero verificamos si existe un pago impago para este expediente
    const [pago] = await pool.query(
      `SELECT id_pago_expediente 
             FROM pagos_expedientes 
             WHERE id_expediente = ? AND estado_de_pago_expediente = 'impago'`,
      [id_expediente]
    );

    if (pago.length === 0) {
      return res
        .status(400)
        .json({ message: "No existe un pago impago para este expediente" });
    }

    const id_pago = pago[0].id_pago_expediente;

    // ✅ Actualizar el registro en pagos_expedientes
    const updatePago = `
            UPDATE pagos_expedientes
            SET 
                link_comprobante_expediente = ?,
                estado_de_pago_expediente = 'en revision',
                nombre_comprobante = ?
            WHERE id_pago_expediente = ?
        `;

    await pool.query(updatePago, [ruta, nombre_archivo, id_pago]);

    return res.json({
      message: "Comprobante cargado y pago puesto en revisión",
      id_pago,
      ruta,
    });
  } catch (error) {
    console.log("Error al subir comprobante:", error);
    return res.status(500).json({ message: "Error al subir un comprobante, intentelo de nuevo mas tarde" });
  }
};

//registrar nuevo pago, otro documento asociado al expediente
const registrarNuevoPagoExpediente = async (req, res) => {
  try {
    const { id_expediente } = req.params;

    // ✅ Verificar archivo
    if (!req.file) {
      return res.status(400).json({ message: "Debe adjuntar un comprobante" });
    }

    const linkComprobante = req.supabaseData.rutaBucket;
    // Insertar nuevo registro en pagos_expedientes

    const nuevoPagoQuery = `
      INSERT INTO pagos_expedientes (
        id_expediente, 
        monto_pago_expediente, 
        fecha_creacion_pago_expediente, 
        fecha_vencimiento_pago_expediente, 
        estado_de_pago_expediente,
        link_comprobante_expediente)
      VALUES (?, 0, NOW(), DATE_ADD(NOW(), INTERVAL 30 DAY), 'en revision', ?)
    `;

    const [result] = await pool.query(nuevoPagoQuery, [
      id_expediente,
      linkComprobante,
    ]);
    return res.status(201).json({
      message: "Nuevo pago registrado y puesto en revisión",
      id_pago: result.insertId,
      linkComprobante,
    });
  } catch (error) {
    console.log("Error al registrar nuevo pago:", error);
    return res.status(500).json({ message: "Error en el servidor, intentelo de nuevo mas tarde" });
  }
};

module.exports = {
  traerExpedientes,
  traerExpedientesImpagos,
  traerExpedientesPagados,
  traerExpedientesRechazados,
  registrarPagoExpediente,
  registrarNuevoPagoExpediente,
};
