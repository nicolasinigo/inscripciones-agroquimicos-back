require("dotenv").config(); 

const conexion = require("./src/config/db");
const app = require("./src/app");

const PORT = process.env.PORT || 3000;

conexion.connect((err) => {
  if (err) {
    console.error("Error al conectar a la base de datos:", err.message);
    process.exit(1);
  }
  console.log("Conectado a la base de datos");

  app.listen(PORT, () => {
    console.log(`Servidor corriendo en http://localhost:${PORT}`);
  });
});
