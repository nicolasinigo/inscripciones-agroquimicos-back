const express = require("express");

const router = express.Router();

const {
  inforAsesores,
} = require("../../../controllers/inscripcionAsesores/infoInscripcionAsesores");

const { validateAsesor } = require("../../../validators/asesorValidator");

const { validateInput } = require("../../../middleware/validationMiddleware");

const {verifyToken} = require("../../../middleware/verifyToken");

//Ruta para cargar informacion de un asesor tecnico
router.post(
  "/asesor/cargarInfoAsesor/:id_usuario",
  verifyToken,
  validateAsesor,
  validateInput,
  inforAsesores
);

module.exports = router