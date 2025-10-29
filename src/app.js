const express = require("express");
const cors = require("cors");
const helmet = require("helmet");

const routerExpedientes = require("./routes/expedientesRoutes");
const routerValidarEmpresas = require("./routes/validarEmpresasRoutes");

const app = express();

app.use(express.json());
app.use(cors());
app.use(helmet());

app.use("/expedientes", routerExpedientes);
app.use("/validar-empresas", routerValidarEmpresas);

module.exports = app;