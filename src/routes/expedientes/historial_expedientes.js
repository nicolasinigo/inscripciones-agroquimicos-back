const express = require("express");
const router = express.Router();

const {
  get_mostrar_expedientes,
  get_anios,
  traerExpedientes,
  traerExpedientesImpagos,
  traerExpedientesPagados,
  traerExpedientesRechazados,
  registrarPagoExpediente,
  registrarNuevoPagoExpediente,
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
//Ruta para traer que seccion de expedientes mostrar
router.post("/get_mostrar/:id_empresa", verifyToken, get_mostrar_expedientes);

//Ruta para traer los años de info dependiendo del tipo
router.post("/get_anios/:id_usuario", verifyToken, get_anios);

//Ruta para traer los expedientes
router.post(
  "/presentarse/:id_usuario",
  verifyToken,
  // idhistorialExpedientes,
  // validateInput,
  traerExpedientes
);

//Ruta para traer los expedientes con pagos impagos
router.post(
  "/impagos/:id_usuario",
  verifyToken,
  // idhistorialExpedientes,
  // validateInput,
  traerExpedientesImpagos
);

//Ruta para traer los expedientes con pagos aprobados o en revision
router.post(
  "/pagados/:id_usuario",
  verifyToken,
  // idEstadoExpediente,
  // validateInput,
  traerExpedientesPagados
);

//Ruta para traer los expedientes con pagos rechazados
router.post(
  "/rechazados/:id_usuario",
  verifyToken,
  // idEstadoExpediente,
  // validateInput,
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
  upload.single("pdf"),
  manejarErrorMulter,
  uploadPdf,
  registrarNuevoPagoExpediente
);

module.exports = router;
