const jwt = require("jsonwebtoken");

const secretKey = process.env.JWT_SECRET;

const verifyToken = (req, res, next) => {
  //Traemos el token desde el header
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
