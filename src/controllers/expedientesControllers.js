const coneccion = require("../config/db");

//traer todos los expedientes en estado 'en revision'
const getAllExpedientes = (req, res) => {
    const consulta= `SELECT e.id_expediente, emp.nombre_empresa,
    e.fecha_emision, pe.monto, pe.estado_de_pago, e.estado_notificacion,
    e.trayecto
    FROM expedientes e
    JOIN pagos_expedientes pe ON pe.id_expediente = e.id_expediente
    JOIN empresas emp ON e.id_empresa = emp.id_empresa
    WHERE pe.estado_de_pago = 'en revision' `;

    coneccion.query(consulta, (error, result) => {
        if (error) {
            console.error("Error al obtener los expedientes:", error);
            return res.status(500).json({ mensaje: "Error al obtener los expedientes" });
        }
        res.status(201).json(result);
    });
}

//traer todos los expedientes en estado 'impagos'
const getExpedientesImpagos = (req, res) => {
    const consulta= `SELECT e.id_expediente, emp.nombre_empresa,
    e.fecha_emision, pe.monto, pe.estado_de_pago, e.estado_notificacion,
    e.trayecto
    FROM expedientes e
    JOIN pagos_expedientes pe ON pe.id_expediente = e.id_expediente
    JOIN empresas emp ON e.id_empresa = emp.id_empresa
    WHERE pe.estado_de_pago = 'impagos' `;

    coneccion.query(consulta, (error, result) => {
        if (error) {
            console.error("Error al obtener los expedientes:", error);
            return res.status(500).json({ mensaje: "Error al obtener los expedientes" });
        }
        res.status(201).json(result);
    });
}

//traer la informacion de un expediente en particular y de el usuario que lo creo
const getInfoExpediente = (req, res) => {
    const { id } = req.params;

    const consulta = `SELECT e.id_expediente,emp.nombre_empresa,
    emp.tipo_empresa, emp.subtipo_empresa
    e.numero_expediente,e.codigo_expediente,
    e.letra,e.anio,e.fecha_emision,
    e.estado_notificacion,e.trayecto,
    pe.fecha_vencimiento_pago_expediente,pe.monto_pago_expediente,
    pe.estado_de_pago_expediente,pe.link_comprobante_expediente,
    pe.comentario_pago_expediente
    u.nombre_usuario,u.email_usuario 
    FROM expedientes e
    JOIN usuarios u ON e.id_empleado = u.id_usuario
    JOIN empresas emp ON e.id_empresa = emp.id_empresa
    JOIN pagos_expediente pe ON pe.id_expediente = e.id_expediente 
    WHERE id_expediente = ?`;

    coneccion.query(consulta, [id], (error, result) => {
        if (error) {
            console.error("Error al obtener el expediente:", error);
            return res.status(500).json({ mensaje: "Error al obtener el expediente" });
        }else if (result.length === 0) {
            return res.status(404).json({ mensaje: "Expediente no encontrado" });
        }
        res.status(201).json(result);
    });
}

const estadoExpediente = (req, res) => {
    const {id_expediente} = req.params;

    const {estado,comentario} = req.body;

    let consulta=''

    if (estado !== 'aprobado') {
        consulta = `UPDATE pagos_expediente 
        SET estado_de_pago_expediente = 'aprobado', comentario_pago_expediente = ?
          WHERE id_expediente = ?`;
    } else {
        consulta = `UPDATE pagos_expediente 
        SET estado_de_pago_expediente = 'rechazado', comentario_pago_expediente = ?
          WHERE id_expediente = ?`;
    }

    coneccion.query(consulta, [comentario || "sin comentario",id_expediente], (error, result) => {
        if (error) {
            console.error("Error al actualizar el expediente:", error);
            return res.status(500).json({ mensaje: "Error al actualizar el expediente" });
        }else if (result.affectedRows === 0) {
            return res.status(404).json({ mensaje: "Expediente no encontrado" });
        }
        res.status(201).json({ mensaje: "Expediente actualizado correctamente" });
    });
}

module.exports = {
    getAllExpedientes,
    getInfoExpediente,
    estadoExpediente
};