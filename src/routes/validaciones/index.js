const express = require("express");
const router = express.Router();

const validar_empresas = require("./validarEmpresasRoutes");
const ver_documentos = require("./verDocumento");
const ver_comprobante_expedientes = require("./verComprobante");
const sesionExpirada = require("../../controllers/validar/sesion_expirada");
const verifyToken = require("../../middleware/verifyToken");

router.use("/empresas", validar_empresas);

router.use("/documentos", ver_documentos);

router.use("/comprobantes_expedientes", ver_comprobante_expedientes);

//Ruta para validar la sesion expirada
router.post("/sesion_expirada/:id_usuario",verifyToken, sesionExpirada);

module.exports = router;
