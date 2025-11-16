const express = require("express");
const router = express.Router();

const generar = require("./generarPDF");
const cargar = require("./cargarPDF");
const inscripcionEmpresas = require("./inscripcionEmpresas/inscripcionEmpresas");
const inscripcionAsesores = require("./inscripcionAsesores/inscripcionAsesores");
const historialInscripciones = require("./HistorialInscripcionesRoutes");

router.use("/generar", generar);

router.use("/cargar", cargar);

router.use("/cargar_info_empresa", inscripcionEmpresas);

router.use("/cargar_info_asesores", inscripcionAsesores);

router.use("/historial_inscripciones", historialInscripciones);

module.exports = router;
