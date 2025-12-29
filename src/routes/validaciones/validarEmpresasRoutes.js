const express = require("express");
const router = express.Router();

const {
  getEmpresasDocumentosRevision,
  getEmpresasComprobantesRevision,
  getDocumentosEmpresa,
  getComprobantesEmpresa,
  updateEstadoDocumento,
} = require("../../controllers/validarEmpresasControllers");

const {
  idValidator,
  idocumentoValidator,
  nuevoEstadoValidator,
} = require("../../validators/validarEmpresasValidator");

const { validateInput } = require("../../middleware/validationMiddleware");

const  verifyToken  = require("../../middleware/verifyToken");

//Ruta para traer las empresas con documentos en estado de revision
router.get(
  "/documentos-revision",
  verifyToken, 
  getEmpresasDocumentosRevision
);
//Ruta para traer las empresas con comprobantes en estado de en revision
router.get(
  "/comprobantes_revision",
  verifyToken,
  getEmpresasComprobantesRevision
);

//Ruta para traer todos los documentos de una empresa
router.get(
  "/documentos-empresa/:id_empresa",
  verifyToken,
  idocumentoValidator,
  validateInput,
  getDocumentosEmpresa
);

//Ruta para traer los comprobantes de una empresa
router.get(
  "/comprobantes/:id_empresa",
  verifyToken,
  getComprobantesEmpresa
);

//Ruta para actualizar el estado de los documentos y comprobantes
router.put(
  "/actualizar_estado_documento/:id_documento",
  verifyToken,
  updateEstadoDocumento
);

module.exports = router;
