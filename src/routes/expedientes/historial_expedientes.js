const express = require("express");
const router = express.Router();

const {
  traerExpedientesSinPagos,
  traerExpedientesImpagos,
  traerExpedientesPagados,
  traerExpedientesRechazados,
  registrarPagoExpediente,
} = require("../../controllers/historialExpedienteControllers");

const {
  idhistorialExpedientes,
  idEstadoExpediente,
} = require("../../validators/historialExpedientesValidator");

const {
  uploadComprobante,
} = require("../../middleware/MulterconfigComprobante");

const { validateInput } = require("../../middleware/validationMiddleware");

const verifyToken = require("../../middleware/verifyToken");

//Ruta para traer los expedientes que no tengan pagos
router.get(
  "/sin_pagos/:id_empresa",
  verifyToken,
  idhistorialExpedientes,
  validateInput,
  traerExpedientesSinPagos
);

//Ruta para traer los expedientes con pagos impagos
router.get(
  "/impagos/:id_empresa",
  verifyToken,
  idhistorialExpedientes,
  validateInput,
  traerExpedientesImpagos
);

//Ruta para traer los expedientes con pagos aprobados o en revision
router.get(
  "/pagados/:id_empresa",
  verifyToken,
  idEstadoExpediente,
  validateInput,
  traerExpedientesPagados
);

//Ruta para traer los expedientes con pagos rechazados
router.get(
  "/rechazados/:id_empresa",
  verifyToken,
  idEstadoExpediente,
  validateInput,
  traerExpedientesRechazados
);

//Ruta para subir comprobantes y cambiar estado de expedientes
router.post(
  "/ComprobantePago",
  verifyToken,
  uploadComprobante.single("comprobante"),
  registrarPagoExpediente
);

module.exports = router;
