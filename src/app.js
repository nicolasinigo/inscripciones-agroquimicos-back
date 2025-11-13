const express = require("express");
const cors = require("cors");
const helmet = require("helmet");

const RouterHistorialInspecciones=require("./routes/HistorialInscripcionesRoutes")

const app = express();

app.use(express.json());
app.use(cors());
app.use(helmet());

app.use("/historialInspecciones",RouterHistorialInspecciones)

module.exports = app;