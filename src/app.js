require("dotenv").config();
const express = require("express");

const cors = require("cors");
const helmet = require("helmet");
const pool = require("./config/db");
const path = require("path");
const multer = require("multer");

const app = express();

app.use(express.json());
app.use(cors());
app.use(
  helmet({
    crossOriginResourcePolicy: { policy: "cross-origin" },
  })
);


app.use((err, req, res, next) => {
  if (err instanceof multer.MulterError) {
    if (err.code === "LIMIT_FILE_SIZE") {
      return res.status(400).json({
        message: "La imagen no puede superar los 5 MB",
      });
    }

    return res.status(400).json({
      message: "Error al subir la imagen",
    });
  }

  if (err.message === "Formato de imagen no permitido") {
    return res.status(400).json({
      message: err.message,
    });
  }

  next(err);
});


// Carpeta pública para archivos subidos
app.use("/uploads", express.static(path.join(process.cwd(), "src/uploads")));

// Permitir acceso público a las imágenes
app.use(
  "/uploads",
  express.static(path.join(process.cwd(), "uploads"))
);


const indexRoutes = require("./routes/indexRoutes");

app.use("/api", indexRoutes);

//Maximo de intentos para conectarse a la db
const maxRetries = 5;
//Intentos de conexion a la db
let retries = 0;

//Funcioen para detectar si hay algun error en la conexion de la db
async function checkDb() {
  let connection;
  try {
    //Guardo el resultado de la conexion si es exitosa
    connection = await pool.getConnection();
    console.log("Conexion a la db exitosa");
    //Salgo de la conexion
    connection.release();
  } catch (error) {
    //Si hay algun error lo captura y aumenta el numero de intentos
    retries++;

    console.log(
      `Error al conectarse a la db (intento: ${retries}), error: ${error}`,
    );

    //Si los intentos no llegan a 5 prueba conectarse otra vez en 5 segundos
    if (retries < maxRetries) {
      console.log("Intentando reconectar en 5 segundos");
      setTimeout(checkDb, 5000);
    } else {
      console.log("Error al conectar a la db, abortando");
      process.exit(1);
    }
  } finally {
    // liberá la conexión SOLO si existe
    if (connection) {
      try {
        connection.release();
      } catch (err) {
        console.warn("Error al liberar la conexion:", err);
      }
    }
  }
}

//Llamo a la funcion para probar la db
checkDb();

module.exports = app;
