const express = require("express");
const Router = express.Router();
const { getUsuariosEmpresa, getUsuariosAsesores, getUsuariosEmpleados,updateUsuarioEmpleado,createUsuarioEmpleado } = require("../controllers/administrarUsuariosController");

Router.get("/empresa", getUsuariosEmpresa);
Router.get("/asesores", getUsuariosAsesores);
Router.get("/empleados", getUsuariosEmpleados);
Router.put("/update/empleados/:id_administrador", updateUsuarioEmpleado);
Router.post("/create/empleados/:id_administrador", createUsuarioEmpleado);

module.exports = Router;