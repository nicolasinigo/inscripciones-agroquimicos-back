const express=require("express")
const Router=express.Router()

const {getExpediente,getExpedientePago,getExpedienteEstado}=require("../controllers/historialExpedienteControllers")
const {idhistorialExpedientes,idEstadoExpediente}=require("../validators/historialExpedientesValidator")
const {validarCampos}=require("../middleware/validarCampos")

Router.get("/:id_empresa",idhistorialExpedientes,validarCampos,getExpediente)
Router.get("/pago/:id_empresa",idhistorialExpedientes,validarCampos,getExpedientePago)
Router.get("/estado/:id_empresa",idEstadoExpediente,validarCampos,getExpedienteEstado)

module.exports=Router