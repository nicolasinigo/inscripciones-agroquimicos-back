const express = require("express");
const router = express.Router()

const verifyToken = require("../../../middleware/verifyToken");
const movimientos_empleados = require("./movimientos_empleados");
const infoMovimientos = require("./infoMovimientos")

//Ruta para usar los traer de movimientos empleados
router.use("/traer",verifyToken,movimientos_empleados)

//Ruta pra traer la info de un tipo de movimiento
router.use("/info",verifyToken,infoMovimientos)

module.exports = router