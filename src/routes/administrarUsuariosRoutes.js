const express = require("express");
const Router = express.Router();

const {
  getUsuariosEmpresa,
  getUsuariosAsesores,
  getUsuariosEmpleados,
  updateUsuarioEmpleado,
  createUsuarioEmpleado,
} = require("../controllers/administrarUsuariosController");

const {
  updateUsuarioEmpleadoValidator,
  createUsuarioEmpleadoValidator,
} = require("../validators/administrarUsuariosValidator");

const { validateInput } = require("../middleware/validationMiddleware");

const verifyToken = require("../middleware/verifyToken");

Router.get("/empresa", verifyToken, getUsuariosEmpresa);

Router.get("/asesores", verifyToken, getUsuariosAsesores);

Router.get("/empleados", verifyToken, getUsuariosEmpleados);

Router.put(
  "/update/empleados/:id_administrador",
  verifyToken,
  updateUsuarioEmpleadoValidator,
  validateInput,
  updateUsuarioEmpleado
);

Router.post(
  "/create/empleados/:id_administrador",
  verifyToken,
  createUsuarioEmpleadoValidator,
  validateInput,
  createUsuarioEmpleado
);

module.exports = Router;
