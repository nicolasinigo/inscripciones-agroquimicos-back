const express = require("express");
const router = express.Router();

const verifyToken = require("../../../middleware/verifyToken");
const {
  getInfoDocumento,
  getInfoUsuario,
  getInfoCurso,
} = require("../../../controllers/vista_empleados/movimientos_empleados/info_movimiento");

//Ruta para traer info de un documento o comprobante
router.get("/documento/:id_documento", verifyToken, getInfoDocumento);

//Ruta para traer info de un usuario
router.get("/usuario/:id_usuario", verifyToken, getInfoUsuario);

//Ruta para traer info de un curso
router.get("/curso/:id_curso", verifyToken, getInfoCurso);

module.exports = router;
