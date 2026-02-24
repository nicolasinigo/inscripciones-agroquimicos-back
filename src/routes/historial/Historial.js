const express = require("express");
const router = express.Router();

const {getHistorialMultas, getHistorialValidarEmpresas,getHistorialCursos} = require("../../controllers/historial/HistorialControllers");
const verifyToken = require("../../middleware/verifyToken");

router.get("/multas", verifyToken, getHistorialMultas);
router.get("/validar-empresas", verifyToken, getHistorialValidarEmpresas);
router.get("/cursos", verifyToken, getHistorialCursos);

module.exports = router;