const express = require("express");
const {
  getAnioYMeses,

  getComercializadorasAutorizadasEsteAnio,
  getComercializadorasAutorizadasaniosanteriores,
} = require("../../controllers/ver_Comercializadoras_controllers");
const router = express.Router();

const verifyToken = require("../../middleware/verifyToken");

//Ruta para traer los años y meses por tipo inscripta o no inscripta de empresas comercializadoras
router.post("/comercializadoras/get_anio_y_meses", verifyToken, getAnioYMeses);

//Ruta para traer las empresas comercializadoras inscriptas
router.post(
  "/comercializadorasInscriptas",
  verifyToken,
  getComercializadorasAutorizadasEsteAnio
);

//Ruta para traer las empresas comercializadoras no inscriptas
router.post(
  "/comercializadorasNoInscriptas",
  verifyToken,
  getComercializadorasAutorizadasaniosanteriores
);

module.exports = router;
