const express = require("express");

const router = express.Router();

const buscarComercializadoras = require("../../controllers/buscadores/buscarComercializadoras");
const buscarAplicadoras = require("../../controllers/buscadores/buscarAplicadoras");

const verifyToken = require("../../middleware/verifyToken");

//Ruta para buscar empresas comercializadoras por nombre
router.post("/comercializadoras", verifyToken, buscarComercializadoras);

//Ruta para buscar empresas aplicadoras por nombre
router.post("/aplicadoras", verifyToken, buscarAplicadoras);

module.exports = router;
