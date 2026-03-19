const {body,param} = require('express-validator');

const estadoExpedienteValidator = [

    param('id_pago_expediente') //valida el campo id_expediente en el params
        .notEmpty().withMessage("El campo 'id_expediente' es obligatorio")//para que no este vacio
        .isInt({min:1}).withMessage("El campo 'id_expediente' debe ser un número entero"),//debe ser un numero entero mayor a 0

    body('estado')//valida el estado en el body
        .notEmpty().withMessage("El campo 'estado' es obligatorio")//para que no este vacio
        .isIn(['aprobado', 'rechazado','impago']).withMessage("El campo 'estado' debe ser 'aprobado', 'rechazado' o 'impago'"),//debe ser uno de estos tres valores
]

const estadoNotificacionExpedienteValidator = [

    param('id_expediente') //valida el campo id_expediente en el params
        .notEmpty().withMessage("El campo 'id_expediente' es obligatorio")//para que no este vacio
        .isInt({min:1}).withMessage("El campo 'id_expediente' debe ser un número entero"),//debe ser un numero entero mayor a 0

    body('estado_notificacion')//valida el estado en el body
        .notEmpty().withMessage("El campo 'estado_notificacion' es obligatorio")//para que no este vacio
]

const idValidator = [
    param('id') //valida el id en los params
        .notEmpty().withMessage("El campo 'id' es obligatorio") //para que no este vacio 
        .isInt({min:1}).withMessage("El campo 'id' debe ser un número entero"),//debe ser un numero entero mayor a 0
]

const id_empresaValidator = [
    param('id_empresa') //valida el id_empresa en los params
        .notEmpty().withMessage("El campo 'id_empresa' es obligatorio") //para que no este vacio 
        .isInt({min:1}).withMessage("El campo 'id_empresa' debe ser un número entero"),//debe ser un numero entero mayor a 0
]

module.exports = {
    estadoExpedienteValidator,
    estadoNotificacionExpedienteValidator,
    idValidator,
    id_empresaValidator
};