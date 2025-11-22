const express = require("express")
const router = express.Router()

const {buscarEmpresa} = require("../../controllers/ver_empresas_asesores/buscar_empresa")

const verifyToken = require("../../middleware/verifyToken")

//Falta el verify token
router.get("/buscar/:cuit",verifyToken,buscarEmpresa)

module.exports = router