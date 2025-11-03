const express = require("express");

const routes = express.Router();

const {
  inforAsesores,
} = require("../../controllers/inscripcionAsesores/infoInscripcionAsesores");

const { validateAsesor } = require("../../validators/asesorValidator");

const { validateInput } = require("../../middleware/validationMiddleware");

const verifyToken = require("../../middleware/verifyToken");

//Ruta para cargar informacion de un asesor tecnico
routes.post(
  "/asesor/cargarInfoAsesor",
  verifyToken,
  validateAsesor,
  validateInput,
  inforAsesores
);

module.exports = routes