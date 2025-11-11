const express = require("express");
const router = express.Router();

const {
  getAllExpedientes,
  getInfoExpediente,
  estadoExpediente,
  getExpedientesImpagos,
} = require("../../controllers/expedientesControllers");

const {
  estadoExpedienteValidator,
  idValidator,
} = require("../../validators/expedienteValidator");

const { validateInput } = require("../../middleware/validationMiddleware");

const {verifyToken} = require("../../middleware/verifyToken");

//Ruta para traer todos los expedientes en estado de revision
router.get("/en_revision", verifyToken, getAllExpedientes);

//Ruta para traer todos los expedientes impagos
router.get("/impagos", verifyToken, getExpedientesImpagos);

//Ruta para traer la info de un expediente
router.get("/:id", verifyToken, idValidator, validateInput, getInfoExpediente);

//Ruta para cambiar el estado de un expediente
router.put(
  "/estado/:id",
  verifyToken,
  estadoExpedienteValidator,
  validateInput,
  estadoExpediente
);

module.exports = router;
