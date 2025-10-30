const { body } = require("express-validator");

const { body } = require("express-validator");

//Validaciones para el formulario de registro
const registerValidation = [
  body("usuario")
    .notEmpty()
    .withMessage("El usuario es obligatorio")
    .isLength({ min: 5, max: 20 })
    .withMessage("El usuario debe tener entre 5 y 20 caracteres"),

  body("email")
    .notEmpty()
    .withMessage("El email es obligatorio")
    .isEmail()
    .withMessage("Email inválido")
    .isLength({ min: 10, max: 50 })
    .withMessage("El email debe tener entre 10 y 50 caracteres"),

  body("contraseña")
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
    .custom((value, { req }) => value === req.body.contraseña)
    .withMessage("Las contraseñas deben coincidir"),
];

//Validaciones para el formulario de login
const loginValidation = [
  body("identificador")
    .notEmpty()
    .withMessage("El usuario o email es obligatorio")
    .isLength({ min: 5, max: 50 })
    .withMessage("El usuario o email debe tener entre 5 y 50 caracteres"),

  body("contraseña")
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
];

module.exports = { registerValidation, loginValidation };
