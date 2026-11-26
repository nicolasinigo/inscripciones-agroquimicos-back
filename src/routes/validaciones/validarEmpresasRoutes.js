const express = require("express");
const router = express.Router();

const {
  getEmpresasDocumentosRevision,
  getEmpresasComprobantesRevision,
  getDocumentosEmpresa,
  getComprobantesEmpresa,
  updateEstadoDocumento,
  updateEstadoPago,
  getDocumentosYComprobantesBuscar,
} = require("../../controllers/validarEmpresasControllers");

const {
  idValidator,
  idocumentoValidator,
  nuevoEstadoValidator,
} = require("../../validators/validarEmpresasValidator");

const { validateInput } = require("../../middleware/validationMiddleware");

const verifyToken = require("../../middleware/verifyToken");

//Ruta para traer las empresas con documentos en estado de revision
router.post("/documentos-revision", verifyToken, getEmpresasDocumentosRevision);

//Ruta para traer las empresas con comprobantes en estado de en revision
router.post(
  "/comprobantes_revision",
  verifyToken,
  getEmpresasComprobantesRevision
);

//Ruta para traer documentos y comprobantes de una entidad al buscar
router.post(
  "/documentos-comprobantes-buscar",
  verifyToken,
  getDocumentosYComprobantesBuscar
);

//Ruta para traer todos los documentos de una empresa
router.post(
  "/documentos-empresa/:id",
  verifyToken,
  // idValidator,
  // validateInput,
  getDocumentosEmpresa
);

//Ruta para traer los comprobantes de una empresa
router.post("/comprobantes/:id_empresa", verifyToken, getComprobantesEmpresa);

//Ruta para actualizar el estado de los documentos y comprobantes
router.put(
  "/actualizar_estado_documento/:id_documento",
  verifyToken,
  updateEstadoDocumento
);

router.post(
  "/aprobacion_autorizacion/:id_pago",
  verifyToken,
  updateEstadoPago
);

module.exports = router;
