const express = require("express");

const {
  getAplicadorasAutorizadasEsteAnio,
  getAplicadorasAutorizadasaniosanteriores,
} = require("../../controllers/ver_Aplicadoras_controllers");

const verifyToken = require("../../middleware/verifyToken");

const router = express.Router();

//Ruta para traer las empresas aplicadoras inscriptas
router.get("/aplicadorasInscriptas", 
  //verifyToken, 
  getAplicadorasAutorizadasEsteAnio
);

//Ruta para traer las empresas aplicadoras no inscriptas
router.get(
  "/aplicadorasNoInscriptas",
  //verifyToken,
  getAplicadorasAutorizadasaniosanteriores
);


module.exports = router;
