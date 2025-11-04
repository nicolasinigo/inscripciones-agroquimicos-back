const express = require("express");

const routes = express.Router();

const {
  declaracionComercializadoras,
  declaracionAplicadoras,
  declaracionAsesores,
  declaracionToxicologicaRoja,
  generarPlanillaStock,
} = require("../../controllers/inscripcionEmpresas/generarPDFEmpresas");

const verifyToken = require("../../middleware/verifyToken");

//Ruta pra generar la declaracion de empresas coomercializadoras
routes.get(
  "/empresa/declaracionComercializadora/:id_usuario",
  verifyToken,
  declaracionComercializadoras
);

//Ruta para generar la declaracion de empresas aplicadoras
routes.get(
  "/empresa/declaracionAplicadora/:id_usuario",
  verifyToken,
  declaracionAplicadoras
);

//Ruta para generar la declaracion de un asesor tecnico
routes.get("/empresa/declaracionAsesor/:id_asesor", verifyToken, declaracionAsesores);

//Ruta para generar la declaracion de toxicologica roja
routes.get(
  "/empresa/declaracionToxicologicaRoja",
  verifyToken,
  declaracionToxicologicaRoja
);

//Ruta para generar la planilla de stock
routes.get("/empresa/planillaStock", verifyToken, generarPlanillaStock);

module.exports = routes;
