const {body,param} = require('express-validator');

const estadoExpedienteValidator = [
    param('id') //valida el id en los params
        .notEmpty().withMessage("El campo 'id' es obligatorio") //para que no este vacio 
        .isInt({min:1}).withMessage("El campo 'id' debe ser un número entero"),//debe ser un numero entero mayor a 0

    body('id_empleado') //valida el campo id_empleado en el body
        .notEmpty().withMessage("El campo 'id_empleado' es obligatorio")//para que no este vacio
        .isInt({min:1}).withMessage("El campo 'id_empleado' debe ser un número entero"),//debe ser un numero entero mayor a 0

    body('estado')//valida el estado en el body
        .notEmpty().withMessage("El campo 'estado' es obligatorio")//para que no este vacio
        .isIn(['aprobado', 'rechazado']).withMessage("El campo 'estado' debe ser 'aprobado' o 'rechazado'"),//debe ser uno de estos dos valores
]


const idValidator = [
    param('id') //valida el id en los params
        .notEmpty().withMessage("El campo 'id' es obligatorio") //para que no este vacio 
        .isInt({min:1}).withMessage("El campo 'id' debe ser un número entero"),//debe ser un numero entero mayor a 0
]

module.exports = {
    estadoExpedienteValidator,
    idValidator
};