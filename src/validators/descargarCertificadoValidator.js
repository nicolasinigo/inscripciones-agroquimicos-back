const { param } = require("express-validator");

const certificadoAsesorValidator = [
  param("id_asesor")
    .notEmpty()
    .withMessage("El id_asesor es obligatorio")
    .isInt({ gt: 0 })
    .withMessage("El id_asesor debe ser un número entero positivo"),
];

const certificadoEmpresaValidator = [
  param("id_usuario")
    .notEmpty()
    .withMessage("El id_usuario es obligatorio")
    .isInt({ gt: 0 })
    .withMessage("El id_usuario debe ser un número entero positivo"),
];

module.exports = {
  certificadoAsesorValidator,
  certificadoEmpresaValidator,
};
