const express = require("express");
const cors = require("cors");
const helmet = require("helmet");

const RouterExpedientesEmpresa=require("../src/routes/historialExpedientesRoutes")

const app = express();

app.use(express.json());
app.use(cors());
app.use(helmet());

app.use("/expedientesEmpresa",RouterExpedientesEmpresa)

module.exports = app;