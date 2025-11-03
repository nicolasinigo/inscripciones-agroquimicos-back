// validators/asesorValidator.js
const { body, param } = require("express-validator");
const allowedDays = [
  "lunes",
  "martes",
  "miercoles",
  "miércoles",
  "jueves",
  "viernes",
  "sabado",
  "sábado",
  "domingo",
];

const validateAsesor = [
  // id_usuario param obligatorio y numérico
  param("id_usuario")
    .exists().withMessage("id_usuario es requerido")
    .isInt({ min: 1 }).withMessage("id_usuario debe ser un número entero positivo"),

  // Campos del asesor
  body("nombre_y_apellido_asesor")
    .exists().withMessage("nombre_y_apellido_asesor es obligatorio")
    .not().isEmpty().withMessage("nombre_y_apellido_asesor no puede estar vacío")
    .isString().withMessage("nombre_y_apellido_asesor debe ser texto"),

  body("dni_asesor")
    .exists().withMessage("dni_asesor es obligatorio")
    .not().isEmpty().withMessage("dni_asesor no puede estar vacío")
    .isNumeric().withMessage("dni_asesor debe contener solo números")
    .isLength({ min: 8, max: 8 }).withMessage("dni_asesor debe tener exactamente 8 dígitos"),

  body("telefono_asesor")
    .exists().withMessage("telefono_asesor es obligatorio")
    .not().isEmpty().withMessage("telefono_asesor no puede estar vacío")
    .matches(/^[0-9+\-\s()]{6,20}$/).withMessage("telefono_asesor inválido"),

  body("email_asesor")
    .exists().withMessage("email_asesor es obligatorio")
    .not().isEmpty().withMessage("email_asesor no puede estar vacío")
    .isEmail().withMessage("email_asesor debe ser un email válido")
    .normalizeEmail(),

  body("domicilio_asesor")
    .exists().withMessage("domicilio_asesor es obligatorio")
    .not().isEmpty().withMessage("domicilio_asesor no puede estar vacío")
    .isString().withMessage("domicilio_asesor debe ser texto"),

  body("titulo_asesor")
    .exists().withMessage("titulo_asesor es obligatorio")
    .not().isEmpty().withMessage("titulo_asesor no puede estar vacío")
    .isString().withMessage("titulo_asesor debe ser texto"),

  body("numero_matricula_asesor")
    .exists().withMessage("numero_matricula_asesor es obligatorio")
    .not().isEmpty().withMessage("numero_matricula_asesor no puede estar vacío")
    .isNumeric().withMessage("numero_matricula_asesor debe ser numérico"),

  body("titulo_otorgado_asesor")
    .exists().withMessage("titulo_otorgado_asesor es obligatorio")
    .not().isEmpty().withMessage("titulo_otorgado_asesor no puede estar vacío")
    .isString().withMessage("titulo_otorgado_asesor debe ser texto"),

  // empresas obligatorio y array
  body("empresas")
    .exists().withMessage("empresas es obligatorio")
    .isArray({ min: 1 }).withMessage("empresas debe ser un array con al menos un elemento"),

  // cada empresa
  body("empresas.*.id_empresa")
    .exists().withMessage("id_empresa es obligatorio")
    .isInt({ min: 1 }).withMessage("id_empresa debe ser número entero positivo"),

  body("empresas.*.hora_desde")
    .exists().withMessage("hora_desde es obligatorio")
    .matches(/^([01]\d|2[0-3]):([0-5]\d)$/).withMessage("hora_desde formato HH:MM"),

  body("empresas.*.hora_hasta")
    .exists().withMessage("hora_hasta es obligatorio")
    .matches(/^([01]\d|2[0-3]):([0-5]\d)$/).withMessage("hora_hasta formato HH:MM"),

  // dias obligatorio y array
  body("empresas.*.dias")
    .exists().withMessage("dias es obligatorio")
    .isArray({ min: 1 }).withMessage("dias debe ser un array con al menos un día"),

  // validar cada dia
  body("empresas.*.dias.*")
    .exists().withMessage("cada dia es obligatorio")
    .isString().withMessage("dia debe ser texto")
    .custom(value => {
      const low = value.toLowerCase().trim();
      if (!allowedDays.includes(low)) {
        throw new Error(`dia inválido: ${value}`);
      }
      return true;
    }),
];

module.exports = { validateAsesor };
