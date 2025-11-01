const express = require("express");

const routes = express.Router();

const {
  declaracionComercializadoras,
  declaracionAplicadoras,
  declaracionAsesores,
  declaracionToxicologicaRoja,
  planillaStock,
} = require("../../controllers/inscripcionEmpresas/generarPDFEmpresas");

//Ruta pra generar la declaracion de empresas coomercializadoras
routes.get("/empresa/declaracionComercializadora/:id",declaracionComercializadoras)

module.exports = routes