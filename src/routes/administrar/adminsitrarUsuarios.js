const express = require("express");
const router = express.Router();

const {
  getAños,
  getUsuariosEmpresa,
  getUsuariosAsesores,
  getUsuariosEmpleados,
  getUsuariosAdministradores,
  updateUsuarioEmpleado,
  createUsuarioEmpleado,
  deleteUsuarioEmpleado,
} = require("../../controllers/administrarUsuariosController");

const {
  updateUsuarioEmpleadoValidator,
  createUsuarioEmpleadoValidator,
} = require("../../validators/administrarUsuariosValidator");

const { validateInput } = require("../../middleware/validationMiddleware");

const verifyToken = require("../../middleware/verifyToken");

//Ruta para traer los años de contenido existente para cada tipo de usuario
router.get("/anios/:tipo", verifyToken, getAños);

//Ruta para traer todos los usuarios que tengan una empresa
router.post("/empresa", verifyToken, getUsuariosEmpresa);

//Ruta para traer todos los usuarios que tengan un usuario
router.post("/asesores", verifyToken, getUsuariosAsesores);

//Ruta para traer todos los usuarios de tipo empleado
router.post("/empleados", verifyToken, getUsuariosEmpleados);

//Ruta para traer toedos los usuarios de tipo administrador
router.post("/administradores", verifyToken, getUsuariosAdministradores);

//Ruta para actualizar un usuario empleado
router.put(
  "/update/empleados/:id_usuario",
  verifyToken,
  updateUsuarioEmpleadoValidator,
  // validateInput,
  updateUsuarioEmpleado
);

//Ruta para crear un usuario empleado
router.post(
  "/create/empleados/:id_empleado",
  verifyToken,
  createUsuarioEmpleadoValidator,
  validateInput,
  createUsuarioEmpleado
);

router.put("/deleteEmpleado/:id_usuario", verifyToken, deleteUsuarioEmpleado);

module.exports = router;
