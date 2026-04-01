const express = require("express");
const router = express.Router();

const {
  getAnioYMeses,
  verAsesoresInscriptos,
  verAsesoresNoInscriptos,
  infoAsesor,
} = require("../../controllers/verAsesoresControllers");

const { validateIdAsesor } = require("../../validators/validateIdAsesor");

const { validateInput } = require("../../middleware/validationMiddleware");

const verifyToken = require("../../middleware/verifyToken");

//Ruta para traer los años y meses por tipo inscripta o no inscripta de empresas aplicadoras
router.post("/get_anio_y_meses", verifyToken, getAnioYMeses);

//Ruta para ver los asesores inscriptos
router.post("/asesoresIscriptos", verifyToken, verAsesoresInscriptos);

//Ruta para trtaer los asesores inscriptos
router.post("/asesoresNoInscriptos", verifyToken, verAsesoresNoInscriptos);

//Rita pára traer la informacion de un asesor
router.get(
  "/traerUn/:id_asesor",
  verifyToken,
  validateIdAsesor,
  validateInput,
  infoAsesor
);

module.exports = router;
