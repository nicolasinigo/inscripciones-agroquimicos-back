const express = require("express");
const router = express.Router();
const {
  getCertificados,
  descargarCertificado,
  descargarCertificadoAsesor,
} = require("../controllers/descargarCertificadosControllers");

const {
  certificadoAsesorValidator,
  certificadoEmpresaValidator,
} = require("../validators/descargarCertificadoValidator");
const { validarCampos } = require("../middleware/validarCampos");
const verifyToken = require("../middleware/verifyToken");

//Ruta para traer los certificados de una entidad
router.post("/get_all/:id_usuario", verifyToken, getCertificados);

//Ruta para descargar certificado de una empresa
router.post(
  "/empresa/:id_usuario",
  verifyToken,
  certificadoEmpresaValidator,
  validarCampos,
  descargarCertificado
);

//Ruta para descargar certificado de un asesor
router.get(
  "/asesor/:id_usuario",
  verifyToken,
  certificadoAsesorValidator,
  validarCampos,
  descargarCertificadoAsesor
);

module.exports = router;
