const express = require("express")
const router = express.Router()

const validar_empresas = require("./validarEmpresasRoutes")
const ver_documentos = require("./verDocumento")

router.use("/empresas",validar_empresas)

router.use("/documentos",ver_documentos)

module.exports = router