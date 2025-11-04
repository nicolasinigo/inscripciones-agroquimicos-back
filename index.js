const app = require("./src/app");

//Realizo la conexion al puerto
const PORT = process.env.PORT || 3000;
app.listen(PORT, (err) => {
  if (err) {
    console.error(" Error al iniciar el servidor:", err);
  } else {
    console.log("Backend conectado al puerto:" + PORT);
  }
});
