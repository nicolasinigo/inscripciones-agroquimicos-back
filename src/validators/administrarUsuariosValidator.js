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
    param('id_administrador')
        .isInt()
        .withMessage('El ID del administrador debe ser un número entero'),
    body('id_usuario')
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
        .withMessage('El email del usuario debe ser un correo electrónico válido'),
    body('rol_usuario')
        .isIn(['administrador', 'empleados', 'asesores', 'empresa'])
        .withMessage('El rol del usuario debe ser uno de los siguientes: administrador, empleados, asesores, empresa')
]

const createUsuarioEmpleadoValidator = [
    param('id_administrador')
        .isInt()
        .withMessage('El ID del administrador debe ser un número entero'),
    body('nombre_usuario')
        .isString()
        .withMessage('El nombre de usuario debe ser una cadena de texto'),
    body('contraseña_usuario')
        .isString()
        .withMessage('La contraseña del usuario debe ser una cadena de texto'),
    body('email_usuario')
        .isEmail()
        .withMessage('El email del usuario debe ser un correo electrónico válido'),
    body('rol_usuario')
        .isIn(['administrador', 'empleados', 'asesores', 'empresa'])
        .withMessage('El rol del usuario debe ser uno de los siguientes: administrador, empleados, asesores, empresa')
]

module.exports = {
    updateUsuarioValidator,
    updateUsuarioEmpleadoValidator,
    createUsuarioEmpleadoValidator,
};