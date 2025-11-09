const express = require("express");

const router = express.Router();

const {
  declaracionComercializadoras,
  declaracionAplicadoras,
  declaracionAsesores,
  declaracionToxicologicaRoja,
  generarPlanillaStock,
} = require("../../controllers/inscripcionEmpresas/generarPDFEmpresas");

const {verifyToken} = require("../../middleware/verifyToken");

//Ruta pra generar la declaracion de empresas coomercializadoras
router.get(
  "/empresa/declaracionComercializadora/:id_usuario",
  verifyToken,
  declaracionComercializadoras
);

//Ruta para generar la declaracion de empresas aplicadoras
router.get(
  "/empresa/declaracionAplicadora/:id_usuario",
  verifyToken,
  declaracionAplicadoras
);

//Ruta para generar la declaracion de un asesor tecnico
router.get("/empresa/declaracionAsesor/:id_asesor", verifyToken, declaracionAsesores);

//Ruta para generar la declaracion de toxicologica roja
router.get(
  "/empresa/declaracionToxicologicaRoja/:id_empresa",
  verifyToken,
  declaracionToxicologicaRoja
);

//Ruta para generar la planilla de stock
router.get("/empresa/planillaStock/:id_empresa", verifyToken, generarPlanillaStock);

module.exports = router;
