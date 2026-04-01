const express = require("express");
const router = express.Router();

const {
  getAniosHistorial,
  getHistorial,
} = require("../../controllers/HistorialInscripcionesControllers");
const {
  idhistorialInscripciones,
} = require("../../validators/historialInscripcionesValidator");
const verifyToken = require("../../middleware/verifyToken");

//Ruta para traer todos los años a mostrar de historial
router.post("/anios/:id_usuario", verifyToken, getAniosHistorial);

router.post(
  "/usuario/:id_usuario",
  verifyToken,
  idhistorialInscripciones,
  getHistorial
);

module.exports = router;
