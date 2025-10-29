const express = require("express");
const app = express();
const {
  registro,
  login,
  recuperarPassword,
  cambioPasswordRecuperado,
} = require("../controllers/authController");
const { validateInput } = require("../middleware/validationMiddleware");
const {
  registerValidation,
  loginValidation,
} = require("../validators/authValidator");
const {
  validarMail,
  validarRecuperarContraseña,
} = require("../validators/recuperarContrasenaValidator");

//Ruta para registrarse
app.post("/registro", registerValidation, validateInput, registro);

//Ruta para iniciar sesion
app.post("/login", loginValidation, validateInput, login);

//Ruta para enviar el mail para recuperar contraseña
app.post(
  "/recuperar-contraseña",
  validarMail,
  validateInput,
  recuperarPassword
);

//Ruta para realizar el cambio de contraseña
app.put(
  "/cambio_password/:token",
  validarRecuperarContraseña,
  validateInput,
  cambioPasswordRecuperado
);

module.exports = app;
