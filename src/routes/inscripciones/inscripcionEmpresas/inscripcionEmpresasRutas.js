const express = require("express");

const router = express.Router();

const {
  inforEmpresa,
  infoAsesores,
} = require("../../../controllers/inscripcionEmpresas/infoInscripcionEmpresas");

const {
  validacionesEmpresa,
  validacionesAsesores,
} = require("../../../validators/empresaValidator");

const { validateInput } = require("../../../middleware/validationMiddleware");

const {verifyToken} = require("../../../middleware/verifyToken");

//Ruta para cargar la informacion de la empresa
router.post(
  "/empresa/cargarInfoEmpresa/:id_usuario",
  verifyToken,
  validacionesEmpresa,
  validateInput,
  inforEmpresa
);

//Ruta para cargar la informacion del asesor
router.post(
  "/empresa/cargarInfoAsesores/:id_usuario",
  verifyToken,
  validacionesAsesores,
  validateInput,
  infoAsesores
);

module.exports = router;
