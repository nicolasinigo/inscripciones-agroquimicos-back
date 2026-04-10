const express = require("express");
const router = express.Router();

const verifyToken = require("../../../middleware/verifyToken");

const {
  getMovimientoPagos,
  getMovimientosDocumentos,
  getMovimientosComprobantes,
  getMovimientosMultas,
  getMovimientosComprobantesMultas,
  getMovimientosMultasYComprobantes,
  getMovimientosCursos,
  getMovmientosUsuarios,
} = require("../../../controllers/vista_empleados/movimientos_empleados/movimiento_empleados_controller");

//Ruta para traer todos los movimientos de tipo pago
router.post("/pagos", verifyToken, getMovimientoPagos);

//Ruta prar traer todos los movimientos de tipo documentos
router.post("/documentos", verifyToken, getMovimientosDocumentos);

//Ruta para traer todos los movimientos de tipo comprobante
router.post("/comprobantes", verifyToken, getMovimientosComprobantes);

// Ruta para traer todos los movimientos de tipo multa
router.post("/multas", verifyToken, getMovimientosMultas);

//Ruta para traer todos los movimientos de tipo comprobante multa
router.post(
  "/comprobantes_multas",
  verifyToken,
  getMovimientosComprobantesMultas
);

//Ruta para traer todos los movimientos conjunto de multas y comprobantes de multas
router.post(
  "/multas_y_comprobantes",
  verifyToken,
  getMovimientosMultasYComprobantes
);

//Ruta para traer todos los movimientos de tipo curso
router.post("/cursos", verifyToken, getMovimientosCursos);

//Ruta para traer todos los movimientos de tipo usuario
router.post("/usuarios", verifyToken, getMovmientosUsuarios);

module.exports = router;
