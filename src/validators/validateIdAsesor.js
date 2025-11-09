const {param} = require('express-validator');

// Valida que el id_asesor sea un número entero positivo
const validateIdAsesor = [
    param('id_asesor')
        .notEmpty() //el id_asesor no debe estar vacío
        .withMessage('El id_asesor es obligatorio.')
        .isInt({ gt: 0 }) //el id_asesor debe ser un entero mayor que 0
        .withMessage('El id_asesor debe ser un número entero positivo.')
];      
module.exports = {
    validateIdAsesor
};