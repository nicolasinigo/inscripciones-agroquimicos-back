const express = require("express");

const router = express.Router();

const buscarComercializadoras = require("../../controllers/buscadores/buscarComercializadoras");
const buscarAplicadoras = require("../../controllers/buscadores/buscarAplicadoras");

const verifyToken = require("../../middleware/verifyToken");
const buscarAsesores = require("../../controllers/buscadores/buscarAsesores");
const buscarUsuarios = require("../../controllers/buscadores/buscadorUsuarios");

//Ruta para buscar empresas comercializadoras por nombre
router.post("/comercializadoras", verifyToken, buscarComercializadoras);

//Ruta para buscar empresas aplicadoras por nombre
router.post("/aplicadoras", verifyToken, buscarAplicadoras);

//Ruta para buscar asesores técnicos por nombre
router.post("/asesores", verifyToken, buscarAsesores);

//Ruta para buscar usuarios por nombre
router.post("/usuarios", verifyToken, buscarUsuarios)

module.exports = router;
