const express = require("express");
const router = express.Router();
const {
  getCursos,
  getOneCurso,
  createCursos,
  updateCursos,
  handleActivacionCurso,
} = require("../../controllers/cursos/backCursosControllers");
const verifyToken = require("../../middleware/verifyToken");

//Ruta para traer todos los cursos
router.get("/traer", verifyToken, getCursos);

//Ruta para traer un curso
router.get("/traer/:id", verifyToken, getOneCurso);

//Ruta para crear un curso
router.post("/create", verifyToken, createCursos);

//Ruta para editar un curso
router.put("/update/:id", verifyToken, updateCursos);

//Ruta para eliminar un curso
router.put("/activacion/:id", verifyToken, handleActivacionCurso);

module.exports = router;
