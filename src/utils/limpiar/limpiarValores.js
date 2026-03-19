const quitarAcentos = (data) =>
  data?.normalize("NFD").replace(/[\u0300-\u036f]/g, "");

const quitarEspacios = (data) => data?.replace(/\s+/g, "");

const quitarSimbolos = (data) => data?.replace(/[^a-zA-Z0-9]/g, "");

module.exports = {
  quitarAcentos,
  quitarEspacios,
  quitarSimbolos,
};
