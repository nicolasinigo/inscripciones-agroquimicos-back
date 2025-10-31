const express = require("express");
const cors = require("cors");
const helmet = require("helmet");

const routerDescargarCertificado = require("./routes/descargarCertificadoRoutes");

const app = express();

app.use(express.json());
app.use(cors());
app.use(helmet());

app.use("/descargarCertificados", routerDescargarCertificado);

module.exports = app;