const express = require("express");
const router = express.Router();

const upload = require("../../middleware/upload");

const verifyToken = require("../../middleware/verifyToken");

const {
  cargarDeclaracionAplicadora,
  cargarDeclaracionAsesor,
  cargarDeclaracionComercializadora,
  cargarPlanillaStock,
  cargarToxicologicaRoja,
  cargarDeclaracionCIAZT,
  cargarContratoSocietarioEstatuto,
  cargarHabilitacionMunicipalComunal,
  cargarComprobante,
} = require("../../controllers/inscripcion/inscripcionEmpresas/cargarDocumentosEmpresas");
const uploadPdf = require("../../middleware/uploadPDF");
const manejarErrorMulter = require("../../middleware/erroresMulter");

//Ruta para cargar el pdf de delcaracion de comercializadora
router.post(
  "/pdf/declaracionComercializadora/:id_usuario",
  verifyToken,
  upload.single("pdf"),
  manejarErrorMulter,
  uploadPdf,
  cargarDeclaracionComercializadora,
);

// ruta: aceptar campo "file"
router.post(
  "/pdf/declaracionAaplicadora/:id_usuario",
  verifyToken,
  upload.single("pdf"),
  manejarErrorMulter,
  uploadPdf,
  cargarDeclaracionAplicadora,
);

//Ruta para cargar el pdf de la declaracion de asesor
router.post(
  "/pdf/declaracionAsesor/:id_usuario",
  verifyToken,
  upload.single("pdf"),
  manejarErrorMulter,
  uploadPdf,
  cargarDeclaracionAsesor,
);

//Ruta para cargar el pdf de la declaracion de toxicologica roja
router.post(
  "/pdf/declaracionToxicologicaRoja/:id_usuario",
  verifyToken,
  upload.single("pdf"),
  manejarErrorMulter,
  uploadPdf,
  cargarToxicologicaRoja,
);

//Ruta pra cargar el pdf de la planilla de stock
router.post(
  "/pdf/planillaStock/:id_usuario",
  verifyToken,
  upload.single("pdf"),
  manejarErrorMulter,
  uploadPdf,
  cargarPlanillaStock,
);

//Ruta para cargar el pdf de la declaracionde CIAZT
router.post(
  "/pdf/declaracionCIAZT/:id_usuario",
  verifyToken,
  upload.single("pdf"),
  manejarErrorMulter,
  uploadPdf,
  cargarDeclaracionCIAZT,
);

router.post(
  "/pdf/contratoSocietarioEstatuto/:id_usuario",
  verifyToken,
  upload.single("pdf"),
  manejarErrorMulter,
  uploadPdf,
  cargarContratoSocietarioEstatuto,
)

router.post(
  "/pdf/cargarHabilitacionMunicipalComunal/:id_usuario",
  verifyToken,
  upload.single("pdf"),
  manejarErrorMulter,
  uploadPdf,
  cargarHabilitacionMunicipalComunal,
)

//Ruta para cargar el pdf de comrpobante de pago
router.post(
  "/pdf/comprobante/:id_usuario",
  verifyToken,
  upload.single("pdf"),
  manejarErrorMulter,
  uploadPdf,
  cargarComprobante,
);

module.exports = router;
