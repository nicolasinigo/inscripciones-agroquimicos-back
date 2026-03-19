const {body, param} = require('express-validator');

const idValidator = [
    param('id') //valida el id en los params
        .notEmpty().withMessage("El campo 'id' es obligatorio") //para que no este vacio 
        .isInt({min:1}).withMessage("El campo 'id' debe ser un número entero"),//debe ser un numero entero mayor a 0
]
const idocumentoValidator = [
    param('id_empresa') //valida el id_empresa en los params
        .notEmpty().withMessage("El campo 'id_empresa' es obligatorio") //para que no este vacio 
        .isInt({min:1}).withMessage("El campo 'id_empresa' debe ser un número entero"),//debe ser un numero entero mayor a 0
]
const nuevoEstadoValidator = [
    param('id_documento') //valida el id en los params
        .notEmpty().withMessage("El campo 'id' es obligatorio") //para que no este vacio 
        .isInt({min:1}).withMessage("El campo 'id' debe ser un número entero"),//debe ser un numero entero mayor a 0

    body('id_empleado') //valida el campo id_empleado en el body
        .notEmpty().withMessage("El campo 'id_empleado' es obligatorio") //para que no este vacio 
        .isInt({min:1}).withMessage("El campo 'id_empleado' debe ser un número entero"),//debe ser un numero entero mayor a 0

    body('tipo_documento') //valida el campo tipo_documento en el body
        .notEmpty().withMessage("El campo 'tipo_documento' es obligatorio") //para que no este vacio 
        .isIn(['documento','comprobante']).withMessage("El campo 'tipo_documento' debe ser 'documento' o 'comprobante'"), //debe ser uno de estos valores

    body('nuevoEstado') //valida el campo nuevoEstado en el body
        .notEmpty().withMessage("El campo 'nuevoEstado' es obligatorio") //para que no este vacio 
        .isIn(['aprobado','en revision','rechazado']).withMessage("El campo 'nuevoEstado' debe ser 'aprobado','en revision','rechazado'"), //debe ser uno de estos valores

    body('comentario_documento') //valida el campo comentario_documento en el body
        .optional() //es opcional
        .isString().withMessage("El campo 'comentario_documento' debe ser una cadena de texto") //debe ser una cadena de texto
]

module.exports = {
    idValidator,
    idocumentoValidator,
    nuevoEstadoValidator
};