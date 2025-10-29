const express = require('express');
const router = express.Router();
const { getEmpresasDocumentosRevision, getEmpresasComprobantesRevision,getDocumentosEmpresa,getComprobantesEmpresa,updateEstadoDocumento } = require('../controllers/validarEmpresasControllers');
const { idValidator,nuevoEstadoValidator } = require('../validators/validarEmpresasValidator');
const { validarCampos } = require('../middleware/validarCampos');

router.get('/documentos-revision', getEmpresasDocumentosRevision);
router.get('/comprobantes-revision', getEmpresasComprobantesRevision);
router.get('/documentos-empresa/:id',idValidator,validarCampos, getDocumentosEmpresa);
router.get('/comprobantes-empresa/:id',idValidator,validarCampos, getComprobantesEmpresa);
router.put('/actualizar-estado-documento/:id',nuevoEstadoValidator,validarCampos, updateEstadoDocumento);

module.exports = router;