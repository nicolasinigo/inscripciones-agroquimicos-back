const express = require("express");

const router = express.Router();

const {
  declaracionComercializadoras,
  declaracionAplicadoras,
  declaracionAsesores,
  declaracionToxicologicaRoja,
  generarPlanillaStock,
} = require("../../controllers/inscripcion/inscripcionEmpresas/generarPDFEmpresas");

const verifyToken  = require("../../middleware/verifyToken");

//Ruta pra generar la declaracion de empresas coomercializadoras
router.get(
  "/declaracionComercializadora/:id_usuario",
  verifyToken,
  declaracionComercializadoras
);

//Ruta para generar la declaracion de empresas aplicadoras
router.get(
  "/declaracionAplicadora/:id_usuario",
  verifyToken,
  declaracionAplicadoras
);

//Ruta para generar la declaracion de un asesor tecnico
router.get("/declaracionAsesor/:id_asesor", verifyToken, declaracionAsesores);

//Ruta para generar la declaracion de toxicologica roja
router.get(
  "/declaracionToxicologicaRoja/:id_empresa",
  verifyToken,
  declaracionToxicologicaRoja
);

//Ruta para generar la planilla de stock
router.post("/planillaStock/:id_empresa", verifyToken, generarPlanillaStock);

module.exports = router;
