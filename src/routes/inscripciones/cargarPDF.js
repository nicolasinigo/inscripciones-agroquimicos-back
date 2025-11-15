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
  cargarComprobante,
} = require("../../controllers/inscripcion/inscripcionEmpresas/cargarDocumentosEmpresas");

//Ruta para cargar el pdf de delcaracion de comercializadora
router.post(
  "/pdf/declaracionComercializadora/:id_usuario",
  verifyToken,
  upload.single("archivo"),
  cargarDeclaracionComercializadora
);

// ruta: aceptar campo "file"
router.post(
  "/pdf/declaracionAaplicadora/:id_usuario",
  verifyToken,
  upload.single("archivo"), // <- antes "archivo"
  cargarDeclaracionAplicadora
);

//Ruta para cargar el pdf de la declaracion de asesor
router.post(
  "/pdf/declaracionAsesor/:id_usuario",
  verifyToken,
  upload.single("archivo"),
  cargarDeclaracionAsesor
);

//Ruta para cargar el pdf de la declaracion de toxicologica roja
router.post(
  "/pdf/declaracionToxicologicaRoja/:id_usuario",
  verifyToken,
  upload.single("archivo"),
  cargarToxicologicaRoja
);

//Ruta pra cargar el pdf de la planilla de stock
router.post(
  "/pdf/planillaStock/:id_usuario",
  verifyToken,
  upload.single("archivo"),
  cargarPlanillaStock
);

//Ruta para cargar el pdf de la declaracionde CIAZT
router.post(
  "/pdf/declaracionCIAZT/:id_usuario",
  verifyToken,
  upload.single("archivo"),
  cargarDeclaracionCIAZT
);

//Ruta para cargar el pdf de comrpobante de pago
router.post(
  "/pdf/comprobante/:id_usuario",
  verifyToken,
  upload.single("archivo"),
  cargarComprobante
);

module.exports = router;
