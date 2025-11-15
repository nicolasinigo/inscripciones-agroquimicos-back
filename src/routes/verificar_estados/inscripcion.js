const express = require("express");
const router = express.Router();
const {
  estadoInscripcion,
} = require("../../controllers/verificar/inscripcion");


const verifyToken = require("../../middleware/verifyToken");


//Ruta para verificar el estado de inscripcion
router.get("/:id_usuario", verifyToken, estadoInscripcion);

module.exports = router;
