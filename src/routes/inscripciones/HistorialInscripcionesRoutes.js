const express=require("express")
const Router=express.Router()

const {getHistorial}=require("../../controllers/HistorialInscripcionesControllers")
const {idhistorialInscripciones}=require("../../validators/historialInscripcionesValidator")

Router.get("/usuario/:id_usuario",idhistorialInscripciones,getHistorial)

module.exports=Router