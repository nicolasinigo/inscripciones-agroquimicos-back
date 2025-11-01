const express = require("express");
const Router = express.Router();
const { getUsuariosEmpresa, getUsuariosAsesores, getUsuariosEmpleados,updateUsuario,updateUsuarioEmpleado,createUsuarioEmpleado } = require("../controllers/administrarUsuariosController");
const { updateUsuarioValidator, updateUsuarioEmpleadoValidator, createUsuarioEmpleadoValidator } = require("../validators/administrarUsuariosValidator");
const {validarCampos} = require("../middleware/validarCampos");

Router.get("/empresa", getUsuariosEmpresa);
Router.get("/asesores", getUsuariosAsesores);
Router.get("/empleados", getUsuariosEmpleados);
Router.put("/update/:id_usuario",updateUsuarioValidator,validarCampos, updateUsuario);
Router.put("/update/empleados/:id_administrador",updateUsuarioEmpleadoValidator, validarCampos,updateUsuarioEmpleado);
Router.post("/create/empleados/:id_administrador",createUsuarioEmpleadoValidator, validarCampos,createUsuarioEmpleado);

module.exports = Router;