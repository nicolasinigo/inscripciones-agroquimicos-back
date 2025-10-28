require("dotenv");
const express = require("express");

const app = express();

const pool = require("./config/db");

const maxRetries = 5;
const retries = 0;

async function checkDb() {
  try {
    const connection = await pool.getConnection();
    console.log("Conexion a la db exitosa");
    connection.release();
  } catch (error) {
    retries++;

    console.log(
      `Error al conectaarse a la db (intento: ${retires}), error: ${error}`
    );

    if (retries < maxRetries) {
      console.log("Intentando reconectar en 5 segundos");
      setTimeout(checkDb, 5000);
    } else {
      console.log("Error al conectar a la db, abortando");
      process.exit(1);
    }
  }
}

module.exports = app;
