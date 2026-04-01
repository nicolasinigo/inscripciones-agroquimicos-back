const express = require("express");

const {
  getAnioYMeses,
  getAplicadorasAutorizadasEsteAnio,
  getAplicadorasAutorizadasaniosanteriores,
} = require("../../controllers/ver_Aplicadoras_controllers");

const verifyToken = require("../../middleware/verifyToken");

const router = express.Router();

//Ruta para traer los años y meses por tipo inscripta o no inscripta de empresas aplicadoras
router.post("/aplicadoras/get_anio_y_meses", verifyToken, getAnioYMeses);

//Ruta para traer las empresas aplicadoras inscriptas
router.post(
  "/aplicadorasInscriptas",
  verifyToken,
  getAplicadorasAutorizadasEsteAnio
);

//Ruta para traer las empresas aplicadoras no inscriptas
router.post(
  "/aplicadorasNoInscriptas",
  verifyToken,
  getAplicadorasAutorizadasaniosanteriores
);

module.exports = router;
