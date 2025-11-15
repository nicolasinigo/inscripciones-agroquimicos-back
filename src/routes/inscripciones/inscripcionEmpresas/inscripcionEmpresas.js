const express = require("express");

const router = express.Router();

const {
  inforEmpresa,
  infoAsesores,
} = require("../../../controllers/inscripcion/inscripcionEmpresas/infoInscripcionEmpresas");

const {
  validacionesEmpresa,
  validacionesAsesores,
} = require("../../../validators/empresaValidator");

const { validateInput } = require("../../../middleware/validationMiddleware");

const verifyToken = require("../../../middleware/verifyToken");

//Ruta para cargar la informacion de la empresa
router.post(
  "/empresa/:id_usuario",
  verifyToken,
  validacionesEmpresa,
  validateInput,
  inforEmpresa
);

//Ruta para cargar la informacion del asesor
router.post(
  "/asesor/:id_usuario",
  verifyToken,
  validacionesAsesores,
  validateInput,
  infoAsesores
);

module.exports = router;
