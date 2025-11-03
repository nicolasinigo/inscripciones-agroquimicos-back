const express = require("express");

const routes = express.Router();

const {
  declaracionComercializadoras,
  declaracionAplicadoras,
  declaracionAsesores,
  declaracionToxicologicaRoja,
  generarPlanillaStock,
} = require("../../controllers/inscripcionEmpresas/generarPDFEmpresas");

//Ruta pra generar la declaracion de empresas coomercializadoras
routes.get("/empresa/declaracionComercializadora/:id",declaracionComercializadoras)

//Ruta para generar la declaracion de empresas aplicadoras
routes.get("/empresa/declaracionAplicadora/:id",declaracionAplicadoras)

//Ruta para generar la declaracion de un asesor tecnico
routes.get("/empresa/declaracionAsesor/:id",declaracionAsesores)

//Ruta para generar la declaracion de toxicologica roja
routes.get("/empresa/declaracionToxicologicaRoja",declaracionToxicologicaRoja)

//Ruta para generar la planilla de stock
routes.get("/empresa/planillaStock",generarPlanillaStock)

module.exports = routes