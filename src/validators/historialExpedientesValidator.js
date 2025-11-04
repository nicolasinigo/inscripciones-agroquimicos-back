const {param, body}=require("express-validator")

const idhistorialExpedientes =[
    param("id_empresa")
    .notEmpty().withMessage("El id_empresa es obligatoria")
    .isInt({gt:0}).withMessage("El id_empresa debe ser un numero entero positivo")
]

const idEstadoExpediente =[
    param("id_empresa")
    .notEmpty().withMessage("El id_empresa es obligatoria")
    .isInt({gt:0}).withMessage("El id_empresa debe ser un numero entero positivo"),
    body("estado_de_pago")
    .notEmpty().withMessage("El estado_de_pago es obligatorio")
    .isString().withMessage("El estado_de_pago debe ser una cadena de texto")
]

module.exports={
    idEstadoExpediente,
    idhistorialExpedientes
}