const bcrypt = require("bcrypt");

//Generar un hash a partir de una contraseña
const generarHash = async (password) => {
  const salt = await bcrypt.genSalt(10);
  return await bcrypt.hash(password, salt);
};

//Comparar una contraseña con hash
const compararHash = async (password, hash) => {
  return await bcrypt.compare(password, hash);
};

module.exports = {
  generarHash,
  compararHash,
};
