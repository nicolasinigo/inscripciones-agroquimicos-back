const express = require("express");
const router = express.Router();

const getDocumento = require("../../controllers/validar/ver_documento");

const {
  idValidator,
  nuevoEstadoValidator,
} = require("../../validators/validarEmpresasValidator");

const { validateInput } = require("../../middleware/validationMiddleware");

const verifyToken = require("../../middleware/verifyToken");

//Ruta para traer un documento
router.get(
  "/:id_documento",
  verifyToken,
  getDocumento
);

module.exports = router;
