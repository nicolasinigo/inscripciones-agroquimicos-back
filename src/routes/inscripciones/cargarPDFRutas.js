const express = require("express");
const router = express.Router();

const upload = require("../../middleware/upload");

const {verifyToken} = require("../../middleware/verifyToken");

const {
  cargarDeclaracionAplicadora,
  cargarDeclaracionAsesor,
  cargarDeclaracionComercializadora,
  cargarPlanillaStock,
  cargarToxicologicaRoja,
  cargarDeclaracionCIAZT
} = require("../../controllers/inscripcionEmpresas/cargarDocumentosEmpresas");

//Ruta para cargar el pdf de delcaracion de comercializadora
router.post("/pdf/declaracionComercializadora", verifyToken, upload.single("archivo"), cargarDeclaracionComercializadora);

//Ruta para cargar el pdf de la declaracion de aplicadora
router.post("/pdf/declaracionAaplicadora",verifyToken, upload.single("archivo"), cargarDeclaracionAplicadora)

//Ruta para cargar el pdf de la declaracion de asesor
router.post("/pdf/declaracionAsesor", verifyToken, upload.single("archivo"), cargarDeclaracionAsesor)

//Ruta para cargar el pdf de la declaracion de toxicologica roja
router.post("/pdf/declaracionToxicologicaRoja", verifyToken, upload.single("archivo"),cargarToxicologicaRoja)

//Ruta pra cargar el pdf de la planilla de stock
router.post("/pdf/planillaStock", verifyToken, upload.single("archivo"), cargarPlanillaStock)

//Ruta para cargar el pdf de la declaracionde CIAZT
router.post("/pdf/declaracionCIAZT", verifyToken, upload.single("archivo"), cargarDeclaracionCIAZT)

module.exports = router