require("dotenv").config();
const express = require("express");

const cors = require("cors");
const helmet = require("helmet");
const pool = require("./config/db");

const app = express();

app.use(express.json());
app.use(cors());
app.use(helmet());

<<<<<<< HEAD
const asesorRutas = require("./routes/verAsesoresRoutes")
const usuariosRoutes = require("./routes/administrarUsuariosRoutes");
const empresasComercializadorasRutas = require("./routes/ver_Comercializadoras_routes");
const empresasAplicadorasRutas = require("./routes/ver_Aplicadoras_routes");
const empresaRutas = require("./routes/empresaRoutes");
const routerExpedientes = require("./routes/expedientesRoutes");
const routerValidarEmpresas = require("./routes/validarEmpresasRoutes");
const cursosRoutes = require("./routes/backCursosRoutes");  
const RouterExpedientesEmpresa=require("../src/routes/historialExpedientesRoutes")
const generarPDFRutas = require("./routes/inscripciones/generarPDFRutas");
const inscripcionEmpresas = require("./routes/inscripciones/inscripcionEmpresas/inscripcionEmpresasRutas");
const inscripcionAsesores = require("./routes/inscripciones/inscripcionAsesores/inscripcionAsesoresRutas");
const cargarPDFRutas = require("./routes/inscripciones/cargarPDFRutas");
const authRoutes = require("./routes/authRoutes");
=======
const indexRoutes = require("./routes/indexRoutes")

app.use("/api",indexRoutes)
>>>>>>> b75a233cf041e1c8a161e59aaa5400e20bc38be5

//Maximo de intentos para conectarse a la db
const maxRetries = 5;
//Intentos de conexion a la db
let retries = 0;

<<<<<<< HEAD
app.use(
  "/ver",
  empresasComercializadorasRutas,
  empresasAplicadorasRutas,
  empresaRutas,
  asesorRutas
);
app.use("/usuarios", usuariosRoutes);
app.use("/expedientes", routerExpedientes);
app.use("/validar-empresas", routerValidarEmpresas);
app.use("/cursos", cursosRoutes);
app.use("/expedientes",RouterExpedientesEmpresa)
app.use("/generar", generarPDFRutas);
app.use("/cargarInfo", inscripcionEmpresas, inscripcionAsesores);
app.use("/cargarPDF", cargarPDFRutas);
app.use("/auth", authRoutes);
app.use("/uploads", express.static("src/uploads"));
=======
>>>>>>> b75a233cf041e1c8a161e59aaa5400e20bc38be5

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
      `Error al conectarse a la db (intento: ${retries}), error: ${error}`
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
