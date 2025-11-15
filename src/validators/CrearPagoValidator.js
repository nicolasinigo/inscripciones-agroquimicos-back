const {body} = require('express-validator');

const crearPagoValidator = [
    body('id_usuario')
        .notEmpty().withMessage('El id_usuario es obligatorio')
        .isInt().withMessage('El id_usuario debe ser un número entero'),
    body('metodo_pago')
        .notEmpty().withMessage('El metodo_pago es obligatorio')
        .isString().withMessage('El metodo_pago debe ser una cadena de texto'),
    body('fecha_vencimiento_pago')
        .notEmpty().withMessage('La fecha_vencimiento_pago es obligatoria')
        .isISO8601().withMessage('La fecha_vencimiento_pago debe ser una fecha válida en formato ISO 8601'),
];    

module.exports = {crearPagoValidator};