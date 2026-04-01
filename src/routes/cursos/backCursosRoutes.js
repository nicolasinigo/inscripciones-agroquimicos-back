const express = require("express");
const router = express.Router();
const {
  get_anios_y_meses,
  get_cursos_proximos,
  get_cursos_realizados,
  getOneCurso,
  createCursos,
  updateCursos,
  handleActivacionCurso,
} = require("../../controllers/cursos/backCursosControllers");
const verifyToken = require("../../middleware/verifyToken");

//Ruta para traer los años y meses de informacion de cursos
router.get("/anio_y_meses", verifyToken, get_anios_y_meses);

//Ruta para traer todos los cursos proximos a iniciar
router.post("/proximos", verifyToken, get_cursos_proximos);

//Ruta para traer todos los cursos ya realizados
router.post("/realizados", verifyToken, get_cursos_realizados);

//Ruta para traer un curso
router.get("/traer/:id", verifyToken, getOneCurso);

//Ruta para crear un curso
router.post("/create", verifyToken, createCursos);

//Ruta para editar un curso
router.put("/update/:id", verifyToken, updateCursos);

//Ruta para eliminar un curso
router.put("/activacion/:id", verifyToken, handleActivacionCurso);

module.exports = router;
