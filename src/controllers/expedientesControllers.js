const pool = require("../config/db");

//traer todos los expedientes
const getAllExpedientes = async (req, res) => {
  try {
    const consulta = `
    SELECT 
      e.id_expediente,
      e.id_empresa,
      e.numero_expediente,
      emp.nombre_empresa,
      e.fecha_emision,
      e.estado_notificacion,
      e.notificar,
      JSON_ARRAYAGG(
    JSON_OBJECT(
      'id_pago_expediente', pe.id_pago_expediente,
      'monto', pe.monto_pago_expediente,
      'estado', pe.estado_de_pago_expediente,
      'link', pe.link_comprobante_expediente,
      'fecha_creacion', pe.fecha_creacion_pago_expediente
    )
    ) AS pagos
    FROM expedientes e
    JOIN empresas emp ON e.id_empresa = emp.id_empresa
    LEFT JOIN pagos_expedientes pe ON pe.id_expediente = e.id_expediente
    GROUP BY e.id_expediente
    ORDER BY e.fecha_emision DESC;
    `;

    const [respuesta] = await pool.query(consulta);

    // if (respuesta.length === 0) {
    //   return res.status(404).json({
    //     message: "No hay expedientes para mostrar",
    //   });
    // }

    return res.status(200).json(respuesta);
  } catch (error) {
    console.error(error);
    return res.status(500).json({
      message: "Error al traer los expedientes",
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
      e.estado_notificacion
    FROM expedientes e
    JOIN pagos_expedientes pe ON pe.id_expediente = e.id_expediente
    JOIN empresas emp ON e.id_empresa = emp.id_empresa
    WHERE pe.estado_de_pago_expediente = 'impago' and e.estado_notificacion = 'notificado' `;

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

//cambiar estado de pago de un expediente
const estadoExpediente = async (req, res) => {
  try {
    const { id_expediente } = req.params;
    const { estado, comentario } = req.body;

    let consulta = "";

    if (estado === "aprobado") {
      consulta = `UPDATE pagos_expedientes 
    SET estado_de_pago_expediente = 'aprobado', comentario_pago_expediente = ?
    WHERE id_expediente = ?`;
    }
    if (estado === "rechazado") {
      consulta = `UPDATE pagos_expedientes 
    SET estado_de_pago_expediente = 'rechazado', comentario_pago_expediente = ?
    WHERE id_expediente = ?`;
    }
    if (estado === "impago") {
      consulta = `UPDATE pagos_expedientes 
    SET estado_de_pago_expediente = 'impago', comentario_pago_expediente = ?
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
    const { estado_notificacion, numero_expediente, id_usuario } = req.body;

    //con¿mprobanmos q el nuevo estado no es igual al actual para evitar movimientos innecesarios
    const [estadoActual] = await pool.query("SELECT estado_notificacion FROM expedientes WHERE id_expediente = ?", [
      id_expediente,
    ]);
    if (estadoActual[0].estado_notificacion === estado_notificacion) {
      return res
      .status(200)
      .json({ message: "Estado de notificación actualizado" }); 
    }

    //actualizamos el estado de notificacion del expediente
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

    // registrar movimiento del cambio de estado de notificacion
    const movimientoConsulta = `INSERT INTO movimientos_empleados (
      id_empleado,
      tipo_entidad,
      id_entidad,
      accion_realizada
    ) VALUES (?,?,?,?)`;

    await pool.query(movimientoConsulta, [
      id_usuario,
      "multa",
      id_expediente,
      `Cambio de estado de notificación del expediente N° ${numero_expediente} a ${estado_notificacion}`,
    ]);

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
//cambiar monto de pago de expediente
const cambiarMontoPagoExpediente = async (req, res) => {
  try {
    const { id_expediente } = req.params;
    const { monto_pago_expediente, id_usuario, numero_expediente } = req.body;

    //conmprobanmos q el nuevo monto no es igual al actual para evitar movimientos innecesarios
    const [montoActual] = await pool.query("SELECT monto_pago_expediente FROM pagos_expedientes WHERE id_expediente = ?", [
      id_expediente,
    ]);

    if (Math.floor(montoActual[0].monto_pago_expediente) === Math.floor(monto_pago_expediente)) {
      return res
      .status(200)
      .json({ message: "Monto del expediente actualizado" }); 
    }

    //actualizamos el monto del pago del expediente
    const consulta = `UPDATE pagos_expedientes 
    SET monto_pago_expediente = ?
    WHERE id_expediente = ?`;

    const [respuesta] = await pool.query(consulta, [
      monto_pago_expediente,
      id_expediente,
    ]);
    if (respuesta.affectedRows === 0) {
      return res
        .status(400)
        .json({ message: "Error al actualizar el monto del expediente" });
    }

    // registrar movimiento del cambio de monto
      const movimientoConsulta = `INSERT INTO movimientos_empleados (
      id_empleado,
      tipo_entidad,
      id_entidad,
      accion_realizada
    ) VALUES (?,?,?,?)`;

    await pool.query(movimientoConsulta, [
      id_usuario,
      "multa",
      id_expediente,
      `Cambio de monto del expediente N° ${numero_expediente} a $${monto_pago_expediente}`,
    ]);

    return res
      .status(200)
      .json({ message: "Monto del expediente actualizado" });
  } catch (error) {
    console.log("Error: " + error);
    return res.status(500).json({
      message:
        "Error al cambiar el monto del expediente, intenelo de nuevo mas tarde",
    });
  }
};

//notificar expediente
const notificarExpediente = async (req, res) => {
  try {
    const { id_expediente } = req.params;
    const { notificar } = req.body;

    const consulta = `UPDATE expedientes 
    SET notificar = ?
    WHERE id_expediente = ?`;

    const [respuesta] = await pool.query(consulta, [notificar, id_expediente]);

    if (respuesta.affectedRows === 0) {
      return res
        .status(400)
        .json({ message: "Error al actualizar el estado del expediente" });
    }

    const constultaNotificacion = `UPDATE pagos_expedientes 
    SET estado_de_pago_expediente = 'notificación'
    WHERE id_expediente = ?`;

    await pool.query(constultaNotificacion, [id_expediente]);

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
        e.estado_notificacion
      FROM expedientes e
      WHERE e.id_empresa = ? and notificar = 1`;
    const [respuesta] = await pool.query(consulta, [id_empresa]);

    if (respuesta.length === 0) {
      return res.status(404).json({
        message: "No se encontraron expedientes asociados a esta empresa",
      });
    }

    return res.status(200).json(respuesta);
  } catch (error) {
    console.log("Error: " + error);
    return res.status(500).json({
      message:
        "Ocurrio un error al traer los expedientes de la empresa, intentelo nuevamente mas tarde",
    });
  }
};

//crear un nuevo expediente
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
      asunto,
      monto,
    } = req.body;
  
    // CALCULAR FECHA DE VENCIMIENTO = fecha_emision + 1 mes
    const fechaEmisionDate = new Date(fecha_emision);
    const fechaVencimiento = new Date(fechaEmisionDate);
    fechaVencimiento.setMonth(fechaVencimiento.getMonth() + 1);

    const fechaVencimientoMySQL = fechaVencimiento.toISOString().slice(0, 10);

    // Insertar el nuevo expediente en la base de datos
    const consulta = `INSERT INTO expedientes (
      id_empleado, 
      id_empresa, 
      numero_expediente, 
      codigo_expediente, 
      letra, 
      anio, 
      fecha_emision, 
      estado_notificacion,  
      asunto
      ) VALUES (?,?,?,?,?,?,?,?,?)`;

    const [respuesta] = await pool.query(consulta, [
      id_usuario,
      id_empresa,
      numero_expediente,
      codigo_expediente,
      letra,
      anio,
      fecha_emision,
      estado_notificacion,
      asunto,
    ]);

    if (respuesta.affectedRows === 0) {
      return res.status(400).json({ message: "Error al crear el expediente" });
    }

    const id_expediente = respuesta.insertId;

    // Insertar el pago asociado al expediente
    const pagoConsulta = `INSERT INTO pagos_expedientes (
      id_expediente, 
      nombre_comprobante,
      monto_pago_expediente, 
      estado_de_pago_expediente,
      fecha_vencimiento_pago_expediente,
      link_comprobante_expediente,
      comentario_pago_expediente
      ) VALUES (?,?,?,?,?,?,?)`;

    const [respuestaPago] = await pool.query(pagoConsulta, [
      id_expediente,
      "sin comprobante",
      monto,
      "inicio",
      fechaVencimientoMySQL,
      null,
      "sin comentario",
    ]);

    if (respuestaPago.affectedRows === 0) {
      return res
        .status(400)
        .json({ message: "Error al crear el pago del expediente" });
    }

    const movimientoConsulta = `INSERT INTO movimientos_empleados (
      id_empleado,
      tipo_entidad,
      id_entidad,
      accion_realizada
    ) VALUES (?,?,?,?)`;

    await pool.query(movimientoConsulta, [
      id_usuario,
      "multa",
      id_expediente,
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

//buscador de expedientes por nombre de empresa
const getBuscadorExpedientes = async (req, res) => {
  try {
    const { empresa } = req.query;

    if (!empresa) {
      return res.status(400).json({
        message: "Debe enviar el nombre de la empresa",
      });
    }

    const consulta = `
      SELECT 
        e.id_expediente,
        e.id_empresa,
        e.numero_expediente,
        emp.nombre_empresa,
        e.fecha_emision,
        e.estado_notificacion,
        e.notificar,
        JSON_ARRAYAGG(
          JSON_OBJECT(
            'id_pago_expediente', pe.id_pago_expediente,
            'monto', pe.monto_pago_expediente,
            'estado', pe.estado_de_pago_expediente,
            'link', pe.link_comprobante_expediente,
            'fecha_creacion', pe.fecha_creacion_pago_expediente
          )
        ) AS pagos
      FROM expedientes e
      JOIN empresas emp ON e.id_empresa = emp.id_empresa
      LEFT JOIN pagos_expedientes pe ON pe.id_expediente = e.id_expediente
      WHERE emp.nombre_empresa LIKE ?
      GROUP BY e.id_expediente
      ORDER BY e.fecha_emision DESC
    `;

    const [rows] = await pool.query(consulta, [`%${empresa}%`]);

    return res.status(200).json(rows);
  } catch (error) {
    console.error(error);
    return res.status(500).json({
      message: "Error al buscar expedientes por empresa",
    });
  }
};

module.exports = {
  getAllExpedientes,
  getExpedientesImpagos,
  getInfoExpediente,
  estadoExpediente,
  estadoNotoficacionExpediente,
  cambiarMontoPagoExpediente,
  traerTodosExpedientesEmpresa,
  createExpediente,
  notificarExpediente,
  getBuscadorExpedientes,
};
