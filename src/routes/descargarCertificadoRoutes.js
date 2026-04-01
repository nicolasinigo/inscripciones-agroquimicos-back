const express = require("express");
const router = express.Router();
const {
  descargarCertificado,
  descargarCertificadoAsesor,
} = require("../controllers/descargarCertificadosControllers");
const {
  certificadoAsesorValidator,
  certificadoEmpresaValidator,
} = require("../validators/descargarCertificadoValidator");
const { validarCampos } = require("../middleware/validarCampos");
const verifyToken = require("../middleware/verifyToken");

router.post(
  "/empresa/:id_empresa",
  verifyToken,
  certificadoEmpresaValidator,
  validarCampos,
  descargarCertificado
);
router.get(
  "/asesor/:id_asesor",
  verifyToken,
  certificadoAsesorValidator,
  validarCampos,
  descargarCertificadoAsesor
);

module.exports = router;
