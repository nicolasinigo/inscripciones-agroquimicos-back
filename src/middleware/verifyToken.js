const jwt = require("jsonwebtoken");

const secretKey = process.env.JWT_SECRET;

const verifyToken = (req, res, next) => {
  //Si no existe headers devuelve error
  if (!req.headers) {
    return res.status(500).json({ message: "No se recibio nada por headers" });
  }

  //Traemos el token desde el headers
  const authHeader = req.headers["authorization"];

  //Si no existe devolvemos error
  if (!authHeader) {
    return res.status(403).json({ message: "Token requerido" });
  }

  try {
    //Decodificamos el token
    const decoded = jwt.verify(authHeader, secretKey);

    //Guardamos los datos
    req.user = decoded;

    //Seguimos con las validaciones siguientes
    next();
  } catch (error) {
    return res.status(401).json({ message: "Token invalido o expirado" });
  }
};

module.exports = {verifyToken};
