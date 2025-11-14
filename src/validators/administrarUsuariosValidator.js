const {param, body} = require('express-validator');

const updateUsuarioValidator = [
    param('id_usuario')
        .isInt()
        .withMessage('El ID del usuario debe ser un número entero'),
    body('nombre_usuario')
        .isString()
        .withMessage('El nombre de usuario debe ser una cadena de texto'),
    body('contraseña_usuario')
        .isString()
        .withMessage('La contraseña del usuario debe ser una cadena de texto'),
    body('email_usuario')
        .isEmail()
        .withMessage('El email del usuario debe ser un correo electrónico válido')
]

const updateUsuarioEmpleadoValidator = [
    param('id_empleado')
        .isInt()
        .withMessage('El ID del administrador debe ser un número entero'),
    body('id_usuario')
        .isInt()
        .withMessage('El ID del usuario debe ser un número entero'),
    body('nombre_usuario')
        .isString()
        .withMessage('El nombre de usuario debe ser una cadena de texto'),
    body('contrasena_usuario')
        .isString()
        .withMessage('La contraseña del usuario debe ser una cadena de texto'),
    body('email_usuario')
        .isEmail()
        .withMessage('El email del usuario debe ser un correo electrónico válido')
]

const createUsuarioEmpleadoValidator = [
    param('id_empleado')
        .isInt()
        .withMessage('El ID del administrador debe ser un número entero'),
    body('nombre_usuario')
        .isString()
        .withMessage('El nombre de usuario debe ser una cadena de texto'),
    body('contrasena_usuario')
        .isString()
        .withMessage('La contraseña del usuario debe ser una cadena de texto'),
    body('email_usuario')
        .isEmail()
        .withMessage('El email del usuario debe ser un correo electrónico válido')
]

module.exports = {
    updateUsuarioEmpleadoValidator,
    createUsuarioEmpleadoValidator,
};