const express = require("express");
const router = express.Router()

const verAplicadoras = require("./ver_aplicadoras_routes");
const verComercializadoras = require("./ver_comercializadoras_routes");
const verAsesores = require("./ver_asesores_routes");
const verEmpresa = require("./ver_empresa_routes");

router.use("/empresas",verAplicadoras,verComercializadoras,verEmpresa)

router.use("/asesores",verAsesores)

module.exports = router