const express = require("express");

const router = express.Router();

const buscarComercializadoras = require("../../controllers/buscadores/buscarComercializadoras");

const verifyToken = require("../../middleware/verifyToken");

//Ruta para buscar empresas comercializadoras por nombre
router.post("/comercializadoras", verifyToken, buscarComercializadoras);

module.exports = router