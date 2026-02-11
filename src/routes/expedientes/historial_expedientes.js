const express = require("express");
const router = express.Router();

const {
  traerExpedientes,
  traerExpedientesImpagos,
  traerExpedientesPagados,
  traerExpedientesRechazados,
  registrarPagoExpediente,
  registrarNuevoPagoExpediente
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
const uploadPdf = require("../../middleware/uploadPDF");
const manejarErrorMulter = require("../../middleware/erroresMulter");
const upload = require("../../middleware/upload");

//Ruta para traer los expedientes 
router.get(
  "/:id_empresa",
  verifyToken,
  idhistorialExpedientes,
  validateInput,
  traerExpedientes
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
  // uploadComprobante.single("comprobante"),
  upload.single("pdf"),
  manejarErrorMulter,
  uploadPdf,
  registrarPagoExpediente
);

//ruta para registrar un nuevo pago de expediente
router.post(
  "/registrarPago/:id_expediente",
  verifyToken,
  uploadComprobante.single("comprobante"),
  registrarNuevoPagoExpediente
);

module.exports = router;
