const express = require("express");
const {
  getComercializadorasAutorizadasEsteAnio,
  getComercializadorasAutorizadasaniosanteriores,
  getInfoEmpresaComercializadora,
} = require("../controllers/ver_Comercializadoras_controllers");
const router = express.Router();

const {verifyToken} = require("../middleware/verifyToken");

const { validateInput } = require("../middleware/validationMiddleware");

const { validateId } = require("../validators/validateId");

//Ruta para traer las empresas comercializadoras inscriptas
router.get(
  "/comerciliazadorasAutorizadasEsteAnio",
  validateInput,
  getComercializadorasAutorizadasEsteAnio
);

//Ruta para traer las empresas comercializadoras no inscriptas
router.get(
  "/comercilizadorasautorizadasAniosAnteriores",
  validateInput,
  getComercializadorasAutorizadasaniosanteriores
);

//Ruta para traer informacion de una empresa
router.get(
  "/empresa/:id_empresa",
  verifyToken,
  validateId,
  validateInput,
  getInfoEmpresaComercializadora
);

module.exports = router;
