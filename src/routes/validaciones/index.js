const express = require("express");
const router = express.Router();

const validar_empresas = require("./validarEmpresasRoutes");
const ver_documentos = require("./verDocumento");
const ver_comprobante_expedientes = require("./verComprobante");

router.use("/empresas", validar_empresas);

router.use("/documentos", ver_documentos);

router.use("/comprobantes_expedientes", ver_comprobante_expedientes);

module.exports = router;
