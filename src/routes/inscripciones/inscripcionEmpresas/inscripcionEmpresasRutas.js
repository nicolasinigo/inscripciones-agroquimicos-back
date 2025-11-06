const express = require("express");

const routes = express.Router();

const {
  inforEmpresa,
  infoAsesores,
} = require("../../../controllers/inscripcionEmpresas/infoInscripcionEmpresas");

const {
  validacionesEmpresa,
  validacionesAsesores,
} = require("../../../validators/empresaValidator");

const { validateInput } = require("../../../middleware/validationMiddleware");

const verifyToken = require("../../../middleware/verifyToken");

//Ruta para cargar la informacion de la empresa
routes.post(
  "/empresa/cargarInfoEmpresa",
  verifyToken,
  validacionesEmpresa,
  validateInput,
  inforEmpresa
);

//Ruta para cargar la informacion del asesor
routes.post(
  "/empresa/cargarInfoAsesores",
  verifyToken,
  validacionesAsesores,
  validateInput,
  infoAsesores
);

module.exports = routes;
