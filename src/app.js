require("dotenv").config();
const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const pool = require("./config/db");
const app = express();

app.use(express.json());
app.use(cors());
app.use(helmet());

const verAsesoresRoutes = require("./routes/verAsesoresRoutes");
const authRoutes = require("./routes/authRoutes");
const empresasComercializadorasRutas = require("./routes/ver_Comercializadoras_routes");
const asesorRutas = require("./routes/verAsesoresRoutes")


app.use("/ver", empresasComercializadorasRutas, verAsesoresRoutes ,asesorRutas);
app.use("/auth", authRoutes);

//Maximo de intentos para conectarse a la db
const maxRetries = 5;
//Intentos de conexion a la db
let retries = 0;

//Funcioen para detectar si hay algun error en la conexion de la db
async function checkDb() {
  try {
    //Guardo el resultado de la conexion si es exitosa
    const connection = await pool.getConnection();
    console.log("Conexion a la db exitosa");
    //Salgo de la conexion
    connection.release();
  } catch (error) {
    //Si hay algun error lo captura y aumenta el numero de intentos
    retries++;

    console.log(
      `Error al conectarse a la db (intento: ${retries}), error: ${error}`
    );

    //Si los intentos no llegan a 5 prueba conectarse otra vez en 5 segundos
    if (retries < maxRetries) {
      console.log("Intentando reconectar en 5 segundos");
      setTimeout(checkDb, 5000);
    } else {
      //Si ya paso los 5 segundos sale por completo
      console.log("Error al conectar a la db, abortando");
      process.exit(1);
    }
  }
}

//Llamo la funcion para probar la db
checkDb();

module.exports = app;
