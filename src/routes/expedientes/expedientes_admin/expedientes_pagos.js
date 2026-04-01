const express = require("express");
const {
  get_expedientes_aprobados,
  get_expedientes_en_revision,
  get_expedientes_impagos,
  get_expedientes_rechazados,
} = require("../../../controllers/expedientes/expedientes_con_pagos");
const verifyToken = require("../../../middleware/verifyToken");
const router = express.Router();

//Ruta para traer los expedientes con pagos aprobados
router.post("/aprobados", verifyToken, get_expedientes_aprobados);

//Ruta para traer los expedientes con pagos en revision
router.post("/en_revision", verifyToken, get_expedientes_en_revision);

//Ruta para traer los expedientes con pagos impagos
router.post("/impagos", verifyToken, get_expedientes_impagos);

//Ruta para traer los expedientes con pagos rechazados
router.post("/rechazados", verifyToken, get_expedientes_rechazados);

module.exports = router;
