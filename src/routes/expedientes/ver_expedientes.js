const express = require("express");
const router = express.Router();

const {
  getAllExpedientes,
  getInfoExpediente,
  estadoExpediente,
  getExpedientesImpagos,
  estadoNotoficacionExpediente,
  trayectoExpediente,
  traerTodosExpedientesEmpresa,
  createExpediente
} = require("../../controllers/expedientesControllers");

const {
  estadoExpedienteValidator,
  estadoNotificacionExpedienteValidator,
  trayectoExpedienteValidator,
  idValidator,
  id_empresaValidator
} = require("../../validators/expedienteValidator");

const { validateInput } = require("../../middleware/validationMiddleware");

const verifyToken = require("../../middleware/verifyToken");

//Ruta para traer todos los expedientes en estado de revision
router.get("/en_revision", 
  verifyToken, 
  getAllExpedientes);

//Ruta para traer todos los expedientes impagos
router.get("/impagos", 
  verifyToken, 
  getExpedientesImpagos);

//Ruta para traer la info de un expediente
router.get("/:id", 
  verifyToken, 
  idValidator, 
  validateInput, 
  getInfoExpediente);

//Ruta para cambiar el estado de un expediente
router.put(
  "/estado/:id_expediente",
  verifyToken,
  estadoExpedienteValidator,
  validateInput,
  estadoExpediente
);

router.put(
  "/estadoNotificacion/:id_expediente",
  verifyToken,
  estadoNotificacionExpedienteValidator,
  validateInput,
  estadoNotoficacionExpediente
);

router.put(
  "/trayecto/:id_expediente",
  verifyToken,
  trayectoExpedienteValidator,
  validateInput,
  trayectoExpediente
);

router.get(
  "/todos/:id_empresa",
  verifyToken,
  id_empresaValidator,
  validateInput,
  traerTodosExpedientesEmpresa
);

router.post(
  "/create/:id_empresa",
  verifyToken,
  createExpediente
);

module.exports = router;
