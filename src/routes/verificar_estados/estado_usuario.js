const express = require("express");
const router = express.Router();

const {
  estadoUsuario,
} = require("../../controllers/verificarAutorizacionControllers");
const { verifyToken } = require("../../middleware/verifyToken");
const { validarIdUsuario } = require("../../validators/validarIdUsuario");

const { validateInput } = require("../../middleware/validationMiddleware");

//Ruta para verificar el estado del usuario, si esta inscripto o no
router.get(
  "/:id_usuario",
  verifyToken,
  validarIdUsuario,
  validateInput,
  estadoUsuario
);

module.exports = router;
