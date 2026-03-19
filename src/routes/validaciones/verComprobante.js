const express = require("express");
const router = express.Router();

const getComprobante = require("../../controllers/validar/ver_comprobante");

const verifyToken = require("../../middleware/verifyToken");

//Ruta para traer un comprobante
router.get("/:id_pago_expediente",verifyToken,getComprobante)

module.exports = router
