const {param, body}=require("express-validator")

const idhistorialInscripciones =[
    param("id_usuario")
    .notEmpty().withMessage("El id_empresa es obligatoria")
    .isInt({gt:0}).withMessage("El id_empresa debe ser un numero entero positivo")
]

module.exports={
    idhistorialInscripciones
}