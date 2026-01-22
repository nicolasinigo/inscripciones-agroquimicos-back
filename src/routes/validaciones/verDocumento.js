const express = require("express");
const router = express.Router();

const getDocumento = require("../../controllers/validar/ver_documento");

const {
  idValidator,
  nuevoEstadoValidator,
} = require("../../validators/validarEmpresasValidator");

const { validateInput } = require("../../middleware/validationMiddleware");

const verifyToken = require("../../middleware/verifyToken");
const { getDocumentos } = require("../../controllers/validar/ver_documentos");

//Ruta para traer un documento
router.get("/:id_documento", verifyToken, getDocumento);

//Ruta para traer todos los documentos de una entidad
router.post("/get_all_documentos_by_user", verifyToken, getDocumentos);

module.exports = router;
