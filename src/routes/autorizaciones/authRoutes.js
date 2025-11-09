const express = require("express");
const router = express.Router()
const {
  register,
  login,
  recuperarPassword,
  cambioPasswordRecuperado,
} = require("../../controllers/authController");
const { validateInput } = require("../../middleware/validationMiddleware");
const {
  registerValidation,
  loginValidation,
} = require("../../validators/authValidator");
const {
  validarMail,
  validarRecuperarContraseña,
} = require("../../validators/recuperarContrasenaValidator");

//Ruta para registrarse
router.post("/registro", registerValidation, validateInput, register);

//Ruta para iniciar sesion
router.post("/login", loginValidation, validateInput, login);

//Ruta para enviar el mail para recuperar contraseña
router.post(
  "/recuperar_contrasena",
  validarMail,
  validateInput,
  recuperarPassword
);

//Ruta para realizar el cambio de contraseña
router.put(
  "/cambio_password/:token",
  validarRecuperarContraseña,
  validateInput,
  cambioPasswordRecuperado
);

module.exports = router;
