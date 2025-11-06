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

const validacionesAsesores = [
  // id_usuario param obligatorio y numérico
  param("id_usuario")
    .exists()
    .withMessage("id_usuario es requerido")
    .isInt({ min: 1 })
    .withMessage("id_usuario debe ser un número entero positivo"),

  // asesores obligatorio y array (mín 1, máx 3)
  body("asesores")
    .exists()
    .withMessage("asesores es obligatorio")
    .isArray({ min: 1, max: 3 })
    .withMessage("asesores debe ser un array (1-3 elementos)"),

  // cada asesor (uso de wildcard asesores.*.)
  body("asesores.*.nombre_y_apellido_asesor")
    .exists()
    .withMessage("nombre_y_apellido_asesor es obligatorio")
    .not()
    .isEmpty()
    .withMessage("nombre_y_apellido_asesor no puede estar vacío")
    .isString()
    .withMessage("nombre_y_apellido_asesor debe ser texto"),

  body("asesores.*.dni_asesor")
    .exists()
    .withMessage("dni_asesor es obligatorio")
    .not()
    .isEmpty()
    .withMessage("dni_asesor no puede estar vacío")
    .isNumeric()
    .withMessage("dni_asesor debe contener solo números")
    .isLength({ min: 8, max: 8 })
    .withMessage("dni_asesor debe tener exactamente 8 dígitos"),

  body("asesores.*.telefono_asesor")
    .exists()
    .withMessage("telefono_asesor es obligatorio")
    .not()
    .isEmpty()
    .withMessage("telefono_asesor no puede estar vacío")
    .matches(/^[0-9+\-\s()]{6,20}$/)
    .withMessage("telefono_asesor inválido"),

  body("asesores.*.email_asesor")
    .exists()
    .withMessage("email_asesor es obligatorio")
    .not()
    .isEmpty()
    .withMessage("email_asesor no puede estar vacío")
    .isEmail()
    .withMessage("email_asesor debe ser un email válido")
    .normalizeEmail(),

  body("asesores.*.domicilio_asesor")
    .exists()
    .withMessage("domicilio_asesor es obligatorio")
    .not()
    .isEmpty()
    .withMessage("domicilio_asesor no puede estar vacío")
    .isString()
    .withMessage("domicilio_asesor debe ser texto"),

  body("asesores.*.titulo_asesor")
    .exists()
    .withMessage("titulo_asesor es obligatorio")
    .not()
    .isEmpty()
    .withMessage("titulo_asesor no puede estar vacío")
    .isString()
    .withMessage("titulo_asesor debe ser texto"),

  // numero_matricula_asesor es string (según tu comentario)
  body("asesores.*.numero_matricula_asesor")
    .exists()
    .withMessage("numero_matricula_asesor es obligatorio")
    .not()
    .isEmpty()
    .withMessage("numero_matricula_asesor no puede estar vacío")
    .isString()
    .withMessage("numero_matricula_asesor debe ser texto"),

  body("asesores.*.titulo_otorgado_asesor")
    .exists()
    .withMessage("titulo_otorgado_asesor es obligatorio")
    .not()
    .isEmpty()
    .withMessage("titulo_otorgado_asesor no puede estar vacío")
    .isString()
    .withMessage("titulo_otorgado_asesor debe ser texto"),

  // horas (sin segundos) a nivel asesor
  body("asesores.*.hora_desde")
    .exists()
    .withMessage("hora_desde es obligatorio")
    .matches(/^([01]\d|2[0-3]):([0-5]\d)$/)
    .withMessage("hora_desde formato HH:MM"),

  body("asesores.*.hora_hasta")
    .exists()
    .withMessage("hora_hasta es obligatorio")
    .matches(/^([01]\d|2[0-3]):([0-5]\d)$/)
    .withMessage("hora_hasta formato HH:MM"),

  // dias obligatorio y array a nivel asesor
  body("asesores.*.dias")
    .exists()
    .withMessage("dias es obligatorio")
    .isArray({ min: 1, max: 7 })
    .withMessage("dias debe ser un array con al menos 1 día"),

  // validar cada dia dentro de dias
  body("asesores.*.dias.*")
    .exists()
    .withMessage("cada dia es obligatorio")
    .isString()
    .withMessage("dia debe ser texto")
    .custom((value) => {
      const low = String(value).toLowerCase().trim();
      if (!allowedDays.includes(low)) {
        throw new Error(`dia inválido: ${value}`);
      }
      return true;
    }),
];

module.exports = { validacionesEmpresa, validacionesAsesores };
