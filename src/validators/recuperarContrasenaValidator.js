const { body } = require("express-validator");

//Validaciones para el mail de recuperacion de contraseña
const validarMail = [
  body("mail")
    .notEmpty()
    .withMessage("El email es obligatorio")
    .isEmail()
    .withMessage("El formato del email es inválido")
    .normalizeEmail(),
];

//Validacion del formulario para recuperar contraseñas
const validarRecuperarContraseña = [
  body("token")
  .notEmpty()
  .withMessage("Token no enviado"),

  body("newPassword")
    .notEmpty()
    .withMessage("La contraseña es obligatoria")
    .isLength({ min: 12, max: 16 })
    .withMessage("La contraseña debe tener entre 12 y 16 caracteres")
    .matches(/[A-Z]/)
    .withMessage("Debe contener al menos una letra mayúscula")
    .matches(/[a-z]/)
    .withMessage("Debe contener al menos una letra minúscula")
    .matches(/[0-9]/)
    .withMessage("Debe contener al menos un número")
    .matches(/[\W_]/)
    .withMessage("Debe contener al menos un carácter especial"),

  body("confirmarContraseña")
    .notEmpty()
    .withMessage("Debes confirmar la contraseña")
    .custom((value, { req }) => value === req.body.newPassword)
    .withMessage("Las contraseñas deben coincidir"),
];

module.exports = {
  validarMail,
  validarRecuperarContraseña,
};
