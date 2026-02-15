const express = require("express");
const router = express.Router()

const verifyToken = require("../../../middleware/verifyToken");
const movimientos_empleados = require("./movimientos_empleados");

//Ruta para usar los traer de movimientos empleados
router.use("/traer",verifyToken,movimientos_empleados)

module.exports = router