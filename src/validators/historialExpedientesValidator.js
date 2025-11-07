const {param, body}=require("express-validator")

const idhistorialExpedientes =[
    param("id_empresa")
    .notEmpty().withMessage("El id_empresa es obligatoria")
    .isInt({gt:0}).withMessage("El id_empresa debe ser un numero entero positivo")
]

const idEstadoExpediente =[
    param("id_empresa")
    .notEmpty().withMessage("El id_empresa es obligatoria")
    .isInt({gt:0}).withMessage("El id_empresa debe ser un numero entero positivo")
]

module.exports={
    idEstadoExpediente,
    idhistorialExpedientes
}