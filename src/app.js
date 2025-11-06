require("dotenv").config();
const express = require("express");
const app = express();
const pool = require("./config/db");
const generarPDFRutas = require("./routes/inscripciones/generarPDFRutas");
const inscripcionEmpresas = require("./routes/inscripciones/inscripcionEmpresas/inscripcionEmpresasRutas");
const inscripcionAsesores = require("./routes/inscripciones/inscripcionAsesores/inscripcionAsesoresRutas");
const cargarPDFRutas = require("./routes/inscripciones/cargarPDFRutas")

//Maximo de intentos para conectarse a la db
const maxRetries = 5;
//Intentos de conexion a la db
let retries = 0;

app.use("/generar", generarPDFRutas);
app.use("/cargarInfo", inscripcionEmpresas, inscripcionAsesores);
app.use("/cargarPDF", cargarPDFRutas)

async function checkDb() {
  let connection;
  try {
    connection = await pool.getConnection(); // con mysql2/promise esto funciona
    console.log("Conexion a la db exitosa");
  } catch (error) {
    retries++;
    console.log(
      `Error al conectaarse a la db (intento: ${retries}), error: ${
        error.message || error
      }`
    );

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
