const { validationResult } = require("express-validator");

//Funcion para validar todas las funciones de validacion de express-validator
const validateInput = (req, res, next) => {
  
  console.log(req.body);
  
  //Guardamos todos los errores que recibimos en req
  const errors = validationResult(req);

  //Si no esta vacio devuelve todos los errores
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }
  next();
};

module.exports = { validateInput };
