const jwt = require("jsonwebtoken");

//Generar un token a partir de un payload
const generarToken = (payload) => {
  return jwt.sign(payload, process.env.JWT_SECRET, { expiresIn: "24h" });
};

//Verificar un token y devuelve el payload codificado
const verificarToken = (token) => {
  return jwt.verify(token, process.env.JWT_SECRET);
};

module.exports = {
  generarToken,
  verificarToken,
};
