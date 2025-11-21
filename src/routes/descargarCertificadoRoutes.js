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
const { verificarToken } = require("../utils/tokenUtils");
const verifyToken = require("../middleware/verifyToken");

router.get(
  "/empresa/:id_empresa",
  verificarToken,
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
