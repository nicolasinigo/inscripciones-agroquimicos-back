const {param} = require('express-validator');

const idHistorial =[
    param("id_usuarioEmpresa")
    .notEmpty()
    .withMessage("El id_usuarioEmpresa es obligatorio")
    .isInt({gt:0})
    .withMessage("el id_usuarioEmpresa debe ser un numero entero positivo")
]

module.exports={
    idHistorial
}