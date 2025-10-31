const express = require("express");
const Router = express.Router();
const {descargarCertificadoAsesor,descargarCertificadoEmpresa} = require("../controllers/descargarCertificadosControllers");
const {certificadoAsesorValidator,certificadoEmpresaValidator} = require("../validators/descargarCertificadoValidator");
const {validarCampos} = require("../middleware/validarCampos")

Router.get("/asesor/:id_asesor",certificadoAsesorValidator,validarCampos, descargarCertificadoAsesor);
Router.get("/empresa/:id_empresa",certificadoEmpresaValidator,validarCampos, descargarCertificadoEmpresa);

module.exports = Router;