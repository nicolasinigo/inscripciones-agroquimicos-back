const express = require("express");
const Router = express.Router();
const {getHistorialEmpresa,getHistorialAsesores}=require("../controllers/backHistorialInscripcionControllers")
const {idHistorial}=require("../validators/backHistorialInscripcionValidators")
const {validarCampos}=require("../middleware/validarCampos")

Router.get("/empresa/:id_usuarioEmpresa",idHistorial,validarCampos,getHistorialEmpresa)
Router.get("/asesor/:id_usuarioAsesor",idHistorial,validarCampos,getHistorialAsesores)

module.exports = Router;