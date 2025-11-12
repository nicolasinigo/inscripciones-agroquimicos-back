const express = require("express");
const router = express.Router();

const upload = require("../../middleware/upload");

const { verifyToken } = require("../../middleware/verifyToken");

const {
  cargarDeclaracionAplicadora,
  cargarDeclaracionAsesor,
  cargarDeclaracionComercializadora,
  cargarPlanillaStock,
  cargarToxicologicaRoja,
  cargarDeclaracionCIAZT,
} = require("../../controllers/inscripcionEmpresas/cargarDocumentosEmpresas");

//Ruta para cargar el pdf de delcaracion de comercializadora
router.post(
  "/pdf/declaracionComercializadora/:id_usuario",
  verifyToken,
  upload.single("archivo"),
  cargarDeclaracionComercializadora
);

//Ruta para cargar el pdf de la declaracion de aplicadora
router.post(
  "/pdf/declaracionAaplicadora/id_usuario",
  verifyToken,
  upload.single("archivo"),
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
  "/pdf/declaracionToxicologicaRoja/:id_ususario",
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

module.exports = router;
