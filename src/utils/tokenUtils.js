const jwt = require("jsonwebtoken");

//Generar un token a partir de un payload y un tiempo de expiracion
const generarToken = (payload, expiresTime) => {
  return jwt.sign(payload, process.env.JWT_SECRET, { expiresIn: expiresTime });
};

//Verificar un token y devuelve el payload codificado
const verificarToken = (token) => {
  return jwt.verify(token, process.env.JWT_SECRET);
};

module.exports = {
  generarToken,
  verificarToken,
};
