const express=require("express")
const Router=express.Router()

const {getHistorial}=require("../../controllers/HistorialInscripcionesControllers")
const {idhistorialInscripciones}=require("../../validators/historialInscripcionesValidator")
const verifyToken = require("../../middleware/verifyToken")

Router.get("/usuario/:id_usuario",verifyToken,idhistorialInscripciones,getHistorial)

module.exports=Router