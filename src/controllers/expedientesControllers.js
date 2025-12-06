const pool = require("../config/db");

//traer todos los expedientes en estado 'en revision'
const getAllExpedientes = async (req, res) => {
  try {
    const consulta = `SELECT 
      e.id_expediente, 
      emp.nombre_empresa,  
      e.fecha_emision, 
      pe.monto_pago_expediente, 
      pe.estado_de_pago_expediente, 
      e.estado_notificacion,
      e.trayecto
    FROM expedientes e
    JOIN pagos_expedientes pe ON pe.id_expediente = e.id_expediente
    JOIN empresas emp ON e.id_empresa = emp.id_empresa
    WHERE pe.estado_de_pago_expediente = 'en revision' `;

    const [respuesta] = await pool.query(consulta);

    if (respuesta.length === 0) {
      return res.status(404).json({
        message: "No hay expedientes en estado de revision para traer",
      });
    }

    return res.status(200).json(respuesta);
  } catch (error) {
    console.log("Error: " + error);
    return res.status(500).json({
      message:
        "Errror al traer todos los expedientes en estado de revision, intentelo de nuevo mas tarde",
    });
  }
};

//traer todos los expedientes en estado 'impagos'
const getExpedientesImpagos = async (req, res) => {
  try {
    const consulta = `SELECT 
      e.id_expediente, 
      emp.nombre_empresa,
      e.fecha_emision, 
      pe.monto_pago_expediente, 
      pe.estado_de_pago_expediente, 
      e.estado_notificacion,
      e.trayecto 
    FROM expedientes e
    JOIN pagos_expedientes pe ON pe.id_expediente = e.id_expediente
    JOIN empresas emp ON e.id_empresa = emp.id_empresa
    WHERE pe.estado_de_pago_expediente = 'impago' `;

    const [respuesta] = await pool.query(consulta);

    if (respuesta.length === 0) {
      return res
        .status(404)
        .json({ message: "No se encontraron expedientes impagos" });
    }

    return res.status(200).json(respuesta);
  } catch (error) {
    console.log("Error: " + error);
    return res.status(500).json({
      message:
        "Error al traer los expedientes impagos, intentelo de nuevo mas tarde",
    });
  }
};

//traer la informacion de un expediente en particular y de el usuario que lo creo
const getInfoExpediente = async (req, res) => {
  try {
    const { id } = req.params;

    const consulta = `SELECT 
    e.id_expediente,
    emp.nombre_empresa,
    emp.tipo_empresa,
    emp.subtipo_empresa,
    u.nombre_usuario,
    e.numero_expediente,
    e.codigo_expediente,
    e.letra,
    e.anio,
    e.fecha_emision,
    e.estado_notificacion,
    e.trayecto,
    pe.fecha_vencimiento_pago_expediente,
    pe.monto_pago_expediente,
    pe.estado_de_pago_expediente,
    pe.id_pago_expediente,
    pe.comentario_pago_expediente,
    u.nombre_usuario,
    u.email_usuario
FROM expedientes e
JOIN usuarios u ON e.id_empleado = u.id_usuario
JOIN empresas emp ON e.id_empresa = emp.id_empresa
LEFT JOIN pagos_expedientes pe ON pe.id_expediente = e.id_expediente
WHERE e.id_expediente = ?
;`;

    const [respuesta] = await pool.query(consulta, [id]);
    console.log("respuesta: " + respuesta);
    console.log("id: " + id);

    if (respuesta.length === 0) {
      return res
        .status(404)
        .json({ message: "No se encontro informacion de este expediente" });
    }

    return res.status(200).json(respuesta);
  } catch (error) {
    console.log("Error: " + error);
    return res
      .status(500)
      .json({ message: "Error al traer la informacion del expediente" });
  }
};

//cambiar estado de expediente
const estadoExpediente = async (req, res) => {
  try {
    const { id_expediente } = req.params;
    const { estado, comentario } = req.body;

    let consulta = "";

    if (estado === "aprobado") {
      consulta = `UPDATE pagos_expedientes 
    SET estado_de_pago_expediente = 'aprobado', comentario_pago_expediente = ?
    WHERE id_expediente = ?`;
    } else {
      consulta = `UPDATE pagos_expedientes 
    SET estado_de_pago_expediente = 'rechazado', comentario_pago_expediente = ?
    WHERE id_expediente = ?`;
    }

    const [respuesta] = await pool.query(consulta, [
      comentario || "sin comentario",
      id_expediente,
    ]);

    if (respuesta.affectedRows === 0) {
      return res
        .status(400)
        .json({ message: "Error al actualizar el estado del expediente" });
    }

    return res
      .status(200)
      .json({ message: "Estado del expediente actualizado" });
  } catch (error) {
    console.log("Error: " + error);
    return res.status(500).json({
      message:
        "Error al cambiar el estado del expediente, intenelo de nuevo mas tarde",
    });
  }
};

//cambiar estado de notificacion de expediente
const estadoNotoficacionExpediente = async (req, res) => {
  try {
    const { id_expediente } = req.params;
    const { estado_notificacion } = req.body;

    const consulta = `UPDATE expedientes 
    SET estado_notificacion = ?
    WHERE id_expediente = ?`;

    const [respuesta] = await pool.query(consulta, [
      estado_notificacion,
      id_expediente,
    ]);

    if (respuesta.affectedRows === 0) {
      return res
        .status(400)
        .json({ message: "Error al actualizar el estado del expediente" });
    }

    return res
      .status(200)
      .json({ message: "Estado de notificación actualizado" });
  } catch (error) {
    console.log("Error: " + error);
    return res.status(500).json({
      message:
        "Error al cambiar el estado del expediente, intenelo de nuevo mas tarde",
    });
  }
};

//cambiar trayecto de expediente
const trayectoExpediente = async (req, res) => {
  try {
    const { id_expediente } = req.params;
    const { trayecto } = req.body;

    const consulta = `UPDATE expedientes 
    SET trayecto = ?
    WHERE id_expediente = ?`;

    const [respuesta] = await pool.query(consulta, [trayecto, id_expediente]);

    if (respuesta.affectedRows === 0) {
      return res
        .status(400)
        .json({ message: "Error al actualizar el estado del expediente" });
    }

    return res
      .status(200)
      .json({ message: "Trayecto del expediente actualizado" });
  } catch (error) {
    console.log("Error: " + error);
    return res.status(500).json({
      message:
        "Error al cambiar el estado del expediente, intenelo de nuevo mas tarde",
    });
  }
};

//traer todos los expedientes de una empresa
const traerTodosExpedientesEmpresa = async (req, res) => {
  try {
    const { id_empresa } = req.params;

    const consulta = `SELECT
        e.id_expediente,
        e.numero_expediente,
        e.codigo_expediente,
        e.letra,
        e.anio,
        e.fecha_emision,
        e.estado_notificacion,
        e.trayecto
      FROM expedientes e
      WHERE e.id_empresa = ?`;
    const [respuesta] = await pool.query(consulta, [id_empresa]);
    if (respuesta.length === 0) {
      return res.status(404).json({
        message: "No se encontraron expedientes asociados a esta empresa",
      });
    }
    console.log("Respuesta expedientes empresa:", respuesta);
    return res.status(200).json(respuesta);
  } catch (error) {
    console.log("Error: " + error);
    return res.status(500).json({
      message:
        "Ocurrio un error al traer los expedientes de la empresa, intentelo nuevamente mas tarde",
    });
  }
};

const createExpediente = async (req, res) => {
  try {
    const { id_empresa } = req.params;
    const {
      id_usuario,
      numero_expediente,
      codigo_expediente,
      letra,
      anio,
      fecha_emision,
      estado_notificacion,
      trayecto,
      asunto,
      monto,
    } = req.body;

    // CALCULAR FECHA DE VENCIMIENTO = fecha_emision + 1 mes
    const fechaEmisionDate = new Date(fecha_emision);
    const fechaVencimiento = new Date(fechaEmisionDate);
    fechaVencimiento.setMonth(fechaVencimiento.getMonth() + 1);

    const fechaVencimientoMySQL = fechaVencimiento.toISOString().slice(0, 10);

    const consulta = `INSERT INTO expedientes (
      id_empleado, 
      id_empresa, 
      numero_expediente, 
      codigo_expediente, 
      letra, 
      anio, 
      fecha_emision, 
      estado_notificacion, 
      trayecto, 
      asunto
      ) VALUES (?,?,?,?,?,?,?,?,?,?)`;

    const [respuesta] = await pool.query(consulta, [
      id_usuario,
      id_empresa,
      numero_expediente,
      codigo_expediente,
      letra,
      anio,
      fecha_emision,
      estado_notificacion,
      trayecto,
      asunto,
    ]);

    if (respuesta.affectedRows === 0) {
      return res.status(400).json({ message: "Error al crear el expediente" });
    }

    const id_expediente = respuesta.insertId;

    if (monto) {
      const pagoConsulta = `INSERT INTO pagos_expedientes (
        id_expediente, 
        monto_pago_expediente, 
        estado_de_pago_expediente,
        fecha_vencimiento_pago_expediente,
        link_comprobante_expediente,
        comentario_pago_expediente
      ) VALUES (?,?,?,?,?,?)`;

      const [respuestaPago] = await pool.query(pagoConsulta, [
        id_expediente,
        monto,
        "impago",
        fechaVencimientoMySQL,
        null,
        "sin comentario",
      ]);

      if (respuestaPago.affectedRows === 0) {
        return res
          .status(400)
          .json({ message: "Error al crear el pago del expediente" });
      }
    }

    const movimientoConsulta = `INSERT INTO movimientos_empleados (
      id_empleado,
      tabla_afectada,
      accion_realizada
    ) VALUES (?,?,?)`;

    await pool.query(movimientoConsulta, [
      id_usuario,
      "expedientes",
      `Creacion del expediente N° ${numero_expediente}-${letra}-${anio}`,
    ]);

    return res
      .status(201)
      .json({ message: "Expediente creado correctamente " });
  } catch (error) {
    console.log("Error: " + error);
    return res.status(500).json({
      message: "Error al crear el expediente, intenelo de nuevo mas tarde",
    });
  }
};

module.exports = {
  getAllExpedientes,
  getExpedientesImpagos,
  getInfoExpediente,
  estadoExpediente,
  estadoNotoficacionExpediente,
  trayectoExpediente,
  traerTodosExpedientesEmpresa,
  createExpediente,
};
