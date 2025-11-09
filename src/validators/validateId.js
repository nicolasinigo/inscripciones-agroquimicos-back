const { param } = require("express-validator");

const validateId = [
  param("id_empresa")
    .notEmpty()
    .withMessage("El ID de la empresa es obligatorio")
    .isInt({ min: 1 })
    .withMessage("El ID debe ser un número entero positivo")
];

module.exports = {validateId}
