const express = require("express");
const router = express.Router();

const verifyToken = require("../../../middleware/verifyToken");
const {
  getInfoDocumento,
  getInfoUsuario,
  getInfoCurso,
  getInfoPago,
  getInfoComprobante,
  getInfoComprobanteMulta,
  getInfoMulta,
} = require("../../../controllers/vista_empleados/movimientos_empleados/info_movimiento");

//Ruta para traer info de un documento
router.get("/documento/:id_documento", verifyToken, getInfoDocumento);

//Ruta para traer info de un comprobante
router.get("/comprobante/:id_comprobante", verifyToken, getInfoComprobante);

//Ruta para traer info de un usuario
router.get("/usuario/:id_usuario", verifyToken, getInfoUsuario);

//Ruta para traer info de un curso
router.get("/curso/:id_curso", verifyToken, getInfoCurso);

//Ruta para traer info de un pago
router.get("/pago/:id_pago", verifyToken, getInfoPago);

//Ruta para traer info de un comprobante de multa
router.get(
  "/comprobante_multa/:id_comprobante",
  verifyToken,
  getInfoComprobanteMulta
);

//Ruta para traer info de una multa
router.get("/multa/:id_multa", verifyToken, getInfoMulta);

module.exports = router;
