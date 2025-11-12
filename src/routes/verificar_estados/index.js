const express = require("express");
const router = express.Router();

const estado_usuario = require("./estado_usuario");
const estado_inscripcion = require("./inscripcion");

//Ruta para ver el estado del usuasrio
router.use("/estado_usuario", estado_usuario);

//Ruta para ver el estado de la iscripcion
router.use("/estado_inscripcion", estado_inscripcion);

module.exports = router;
