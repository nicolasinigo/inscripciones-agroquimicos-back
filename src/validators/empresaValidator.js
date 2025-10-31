const { body } = require("express-validator");

const validacionesEmpresa = [
  // --- Campos de la Empresa ---
  body("tipo_maquinaria")
    .notEmpty()
    .withMessage("El tipo de maquinaria es obligatorio."),
  body("tipo_empresa")
    .notEmpty()
    .withMessage("El tipo de empresa es obligatorio."),
  body("subtipo_empresa")
    .notEmpty()
    .withMessage("El subtipo de empresa es obligatorio."),
  body("nombre_empresa")
    .notEmpty()
    .withMessage("El nombre de la empresa es obligatorio."),

  // CUIT: Obligatorio, 11 dígitos y numérico
  body("cuit_empresa")
    .notEmpty()
    .withMessage("El CUIT es obligatorio.")
    .isLength({ min: 11, max: 11 })
    .withMessage("El CUIT debe tener 11 dígitos.")
    .isNumeric()
    .withMessage("El CUIT solo debe contener números."),

  //Direccion de la empresa
  body("domicilio_legal_empresa")
    .notEmpty()
    .withMessage("El domicilio legal es obligatorio."),
  body("domicilio_real_empresa")
    .notEmpty()
    .withMessage("El domicilio real es obligatorio."),
  body("localidad_empresa")
    .notEmpty()
    .withMessage("La localidad de la empresa es obligatoria."),
  body("departamento_empresa")
    .notEmpty()
    .withMessage("El departamento de la empresa es obligatorio."),
  body("provincia_empresa")
    .notEmpty()
    .withMessage("La provincia de la empresa es obligatoria."),
  body("telefono_empresa")
    .notEmpty()
    .withMessage("El teléfono de la empresa es obligatorio."),

  // Email de la empresa: Obligatorio y formato válido
  body("email_empresa")
    .notEmpty()
    .withMessage("El email de la empresa es obligatorio.")
    .isEmail()
    .withMessage("El email de la empresa debe ser válido.")
    .normalizeEmail(),

  // --- Campos del Titular ---
  body("titular_empresa")
    .notEmpty()
    .withMessage("El nombre del titular es obligatorio."),
  body("dni_titular")
    .notEmpty()
    .withMessage("El DNI del titular es obligatorio.")
    .isNumeric()
    .withMessage("El DNI solo debe contener números."),
  body("domicilio_titular")
    .notEmpty()
    .withMessage("El domicilio del titular es obligatorio."),
  body("localidad_titular")
    .notEmpty()
    .withMessage("La localidad del titular es obligatoria."),
  body("departamento_titular")
    .notEmpty()
    .withMessage("El departamento del titular es obligatorio."),
  body("provincia_titular")
    .notEmpty()
    .withMessage("La provincia del titular es obligatoria."),
  body("telefono_titular")
    .notEmpty()
    .withMessage("El teléfono del titular es obligatorio."),

  // Email del titular: Obligatorio y formato válido
  body("email_titular")
    .notEmpty()
    .withMessage("El email del titular es obligatorio.")
    .isEmail()
    .withMessage("El email del titular debe ser válido.")
    .normalizeEmail(),
];

module.exports = { validacionesEmpresa };
