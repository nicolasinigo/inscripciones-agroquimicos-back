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

router.get(
  "/empresa/:id_empresa",
  certificadoEmpresaValidator,
  validarCampos,
  descargarCertificado
);
router.get(
  "/asesor/:id_asesor",
  certificadoAsesorValidator,
  validarCampos,
  descargarCertificadoAsesor
);

module.exports = router;
