const express = require("express");
const {
  getComercializadorasAutorizadasEsteAnio,
  getComercializadorasAutorizadasaniosanteriores,
  getInfoEmpresaComercializadora,
} = require("../controllers/ver_Comercializadoras_controllers");
const router = express.Router();

const {verifyToken} = require("../middleware/verifyToken");

//Ruta para traer las empresas comercializadoras inscriptas
router.get(
  "/comercializadorasInscriptas",
  verifyToken,
  getComercializadorasAutorizadasEsteAnio
);

//Ruta para traer las empresas comercializadoras no inscriptas
router.get(
  "/comercializadorasNoInscriptas",
  verifyToken,
  getComercializadorasAutorizadasaniosanteriores
);


module.exports = router;
