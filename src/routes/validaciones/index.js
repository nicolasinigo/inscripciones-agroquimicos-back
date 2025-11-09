const express = require("express")
const router = express.Router()

const validar_empresas = require("./validarEmpresasRoutes")

router.use("/empresas",validar_empresas)

module.exports = router