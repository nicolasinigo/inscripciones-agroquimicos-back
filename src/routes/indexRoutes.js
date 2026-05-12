const express = require("express");
const router = express.Router();

// Importar los módulos de rutas
const ver_empresas_asesores = require("./ver_empresas_asesores/index");
const expedientes = require("./expedientes/index");
const estados = require("./verificar_estados/index");
const administrar = require("./administrar/index");
const autorizaciones = require("./autorizaciones/index");
const cursos = require("./cursos/index");
const validar = require("./validaciones/index");
const inscripcion = require("./inscripciones/index");
const certificados = require("./descargarCertificadoRoutes");
const CrearPagoRouter = require("./CrearPagoRouter");
const general = require("./generales/index");
const buscar = require("./buscar/buscarEntidades");
const mailGlobal = require("./mailGlobal/index");
const movimientos_empleados = require("./vista_empleados/movimientos_empleados/index");
const indexPagos = require("./vista_empleados/pagos/index");
const ingresosRoutes = require("./ingresos/ingresosRoutes");

router.use("/ver", ver_empresas_asesores);
router.use("/expedientes", expedientes);
router.use("/verificar", estados);
router.use("/administrar", administrar);
router.use("/autorizaciones", autorizaciones);
router.use("/cursos", cursos);
router.use("/validar", validar);
router.use("/inscripcion", inscripcion);
router.use("/certificados", certificados);
router.use("/pagar", CrearPagoRouter);
router.use("/general", general);
router.use("/buscar", buscar);
router.use("/enviar", mailGlobal);
router.use("/movimientos_empleados", movimientos_empleados);
router.use("/pagos", indexPagos);
router.use("/ingresos", ingresosRoutes);

module.exports = router;
