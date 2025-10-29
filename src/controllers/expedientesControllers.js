const coneccion = require("../config/db");

//traer todos los expedientes en estado 'en revision'
const getAllExpedientes = (req, res) => {
    const consulta= `select e.id_expediente, u.nombre_usuario, emp.nombre_empresa,
    e.fecha_emision, e.fecha_vencimiento, e.monto, e.estado_de_pago, e.estado_notificacion from expedientes e
    join usuarios u on e.id_empleado = u.id_usuario
    join empresas emp on e.id_empresa = emp.id_empresa
    where e.estado_de_pago= 'en revision' `;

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
    const consulta = `SELECT e.id_expediente,emp.nombre_empresa,e.numero_expediente,e.codigo_expediente,e.letra,
    e.anio,e.fecha_emision,e.fecha_vencimiento,e.monto,e.estado_de_pago,e.link_comprobante,e.estado_notificacion,e.trayecto,e.asunto,e.fecha_creacion_expediente,
    u.nombre_usuario,u.email_usuario,u.rol_usuario FROM expedientes e
    join usuarios u on e.id_empleado = u.id_usuario
    join empresas emp on e.id_empresa = emp.id_empresa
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
    const {id} = req.params;

    const {estado} = req.body;

    if (!estado) {
        return res.status(400).json({ mensaje: "El campo 'estado' es obligatorio" });
    }
    console.log(estado);
    console.log(id)

    let consulta=''

    if (estado !== 'aprobado') {
        consulta = `UPDATE expedientes SET estado_de_pago = 'rechazado' WHERE id_expediente = ?`;
    } else {
        consulta = `UPDATE expedientes SET estado_de_pago = 'aprobado' WHERE id_expediente = ?`;
    }

    coneccion.query(consulta, [id], (error, result) => {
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