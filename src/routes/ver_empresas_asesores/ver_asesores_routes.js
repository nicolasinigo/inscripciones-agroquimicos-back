const express = require("express");
const router = express.Router();

const {
  verAsesoresInscriptos,
  verAsesoresNoInscriptos,
  infoAsesor,
} = require("../../controllers/verAsesoresControllers");

const { validateIdAsesor } = require("../../validators/validateIdAsesor");

const { validateInput } = require("../../middleware/validationMiddleware");

const verifyToken  = require("../../middleware/verifyToken");

//Ruta para ver los asesores inscriptos
router.get("/asesoresIscriptos", 
  //verifyToken, 
  verAsesoresInscriptos);

//Ruta para trtaer los asesores inscriptos
router.get("/asesoresNoInscriptos", 
  //verifyToken, 
  verAsesoresNoInscriptos);

//Rita pára traer la informacion de un asesor
router.get(
  "/traerUn/:id_asesor",
  //verifyToken,
  validateIdAsesor,
  validateInput,
  infoAsesor
);

module.exports = router;
