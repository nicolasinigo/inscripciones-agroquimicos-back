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
    .exists().withMessage("nombre y apellido_asesor es obligatorio")
    .not().isEmpty().withMessage("nombre y apellido_asesor no puede estar vacío")
    .isString().withMessage("nombre y apellido_asesor debe ser texto"),

  body("dni_asesor")
    .exists().withMessage("dni asesor es obligatorio")
    .not().isEmpty().withMessage("dni asesor no puede estar vacío")
    .isNumeric().withMessage("dni asesor debe contener solo números")
    .isLength({ min: 8, max: 8 }).withMessage("dni asesor debe tener exactamente 8 dígitos"),

  body("telefono_asesor")
    .exists().withMessage("telefono asesor es obligatorio")
    .not().isEmpty().withMessage("telefono asesor no puede estar vacío")
    .matches(/^[0-9+\-\s()]{6,20}$/).withMessage("telefono asesor inválido"),

  body("email_asesor")
    .exists().withMessage("email asesor es obligatorio")
    .not().isEmpty().withMessage("email asesor no puede estar vacío")
    .isEmail().withMessage("email asesor debe ser un email válido")
    .normalizeEmail(),

  body("domicilio_asesor")
    .exists().withMessage("domicilio asesor es obligatorio")
    .not().isEmpty().withMessage("domicilio asesor no puede estar vacío")
    .isString().withMessage("domicilio asesor debe ser texto"),

  body("titulo_asesor")
    .exists().withMessage("titulo asesor es obligatorio")
    .not().isEmpty().withMessage("titulo asesor no puede estar vacío")
    .isString().withMessage("titulo asesor debe ser texto"),

  // numero_matricula_asesor como string
  body("numero_matricula_asesor")
    .exists().withMessage("numero matricula_asesor es obligatorio")
    .not().isEmpty().withMessage("numero matricula_asesor no puede estar vacío")
    .isString().withMessage("numero matricula_asesor debe ser texto"),

  body("titulo_otorgado_asesor")
    .exists().withMessage("titulo otorgado asesor es obligatorio")
    .not().isEmpty().withMessage("titulo otorgado asesor no puede estar vacío")
    .isString().withMessage("titulo otorgado asesor debe ser texto"),

  // empresas obligatorio y array
  body("empresas")
    .exists().withMessage("empresas es obligatorio")
    .isArray({ min: 1 }).withMessage("empresas debe ser un array con al menos un elemento"),

  // cada empresa
  body("empresas.*.id_empresa")
    .exists().withMessage("id_empresa es obligatorio")
    .isInt({ min: 1 }).withMessage("id_empresa debe ser número entero positivo"),

  body("empresas.*.hora_desde")
    .exists().withMessage("hora desde es obligatorio")
    .matches(/^([01]\d|2[0-3]):([0-5]\d)$/).withMessage("hora desde formato HH:MM"),

  body("empresas.*.hora_hasta")
    .exists().withMessage("hora hasta es obligatorio")
    .matches(/^([01]\d|2[0-3]):([0-5]\d)$/).withMessage("hora hasta formato HH:MM"),

  // dias obligatorio y array dentro de cada empresa
  body("empresas.*.dias")
    .exists().withMessage("dias es obligatorio")
    .isArray({ min: 1 }).withMessage("dias debe ser un array con al menos un día"),

  // validar cada dia dentro de dias
  body("empresas.*.dias.*")
    .exists().withMessage("cada dia es obligatorio")
    .isString().withMessage("dia debe ser texto")
    .custom(value => {
      const low = String(value).toLowerCase().trim();
      if (!allowedDays.includes(low)) {
        throw new Error(`dia inválido: ${value}`);
      }
      return true;
    }),
];

module.exports = { validateAsesor };
