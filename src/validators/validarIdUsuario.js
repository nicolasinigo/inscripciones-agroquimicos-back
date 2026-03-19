const { param } = require("express-validator");


const validarIdUsuario = [
    param("id_usuario")
    .notEmpty()
    .withMessage("El id del usuario es obligatorio")
]

module.exports = {validarIdUsuario}