const express = require("express");
const cors = require("cors");
const helmet = require("helmet");

const routerExpedientes = require("./routes/expedientesRoutes");

const app = express();

app.use(express.json());
app.use(cors());
app.use(helmet());

app.use("/expedientes", routerExpedientes);

module.exports = app;