const express = require("express");
const cors = require("cors");
const helmet = require("helmet");

const routerHistorialEmpresa=require("../src/routes/backHistorialInscripcionRoutes")

const app = express();

app.use(express.json());
app.use(cors());
app.use(helmet());

app.use("/historial",routerHistorialEmpresa)

module.exports = app;