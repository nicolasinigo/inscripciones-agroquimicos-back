const express = require("express");

const routes = express.Router();

const {
  declaracionAsesores,
} = require("../../controllers/inscripcionEmpresas/generarPDFEmpresas");

const verifyToken = require("../../middleware/verifyToken");

//Ruta para generar la declaracion de un asesor tecnico
routes.get("/asesor/declaracionAsesor/:id_asesor", verifyToken, declaracionAsesores);

module.exports = routes;
