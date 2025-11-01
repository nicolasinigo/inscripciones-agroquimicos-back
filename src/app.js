const express = require("express");
const cors = require("cors");
const helmet = require("helmet");

const usuariosRoutes = require("./routes/administrarUsuariosRoutes");

const app = express();

app.use(express.json());
app.use(cors());
app.use(helmet());

app.use("/usuarios", usuariosRoutes);

module.exports = app;