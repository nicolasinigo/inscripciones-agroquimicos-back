const {body, param} = require('express-validator');

const idValidator = [
    param('id') //valida el id en los params
        .notEmpty().withMessage("El campo 'id' es obligatorio") //para que no este vacio 
        .isInt({min:1}).withMessage("El campo 'id' debe ser un número entero"),//debe ser un numero entero mayor a 0
]

const nuevoEstadoValidator = [
    param('id') //valida el id en los params
        .notEmpty().withMessage("El campo 'id' es obligatorio") //para que no este vacio 
        .isInt({min:1}).withMessage("El campo 'id' debe ser un número entero"),//debe ser un numero entero mayor a 0

    body('nuevoEstado') //valida el campo nuevoEstado en el body
        .notEmpty().withMessage("El campo 'nuevoEstado' es obligatorio") //para que no este vacio 
        .isIn(['aprobado','en revision','rechazado']).withMessage("El campo 'nuevoEstado' debe ser 'aprobado','en revision','rechazado'"), //debe ser uno de estos valores
]

module.exports = {
    idValidator,
    nuevoEstadoValidator
};