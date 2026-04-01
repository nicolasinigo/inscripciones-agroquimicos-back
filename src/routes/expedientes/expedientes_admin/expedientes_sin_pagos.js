const express = require("express");

const verifyToken = require("../../../middleware/verifyToken");
const {
  get_expedientes_sin_notificar,
  get_expedientes_notificados,
} = require("../../../controllers/expedientes/expedientes_sin_pagos");
const router = express.Router();

//Ruta para traer los expedientes sin pagos y sin notificar
router.post("/sin_notificar", verifyToken, get_expedientes_sin_notificar);

//Ruta para traer los expedientes sin pagos y notificados
router.post("/notificados", verifyToken, get_expedientes_notificados);

module.exports = router;
