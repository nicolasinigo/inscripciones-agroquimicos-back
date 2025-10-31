const express = require("express");
const cors = require("cors");
const helmet = require("helmet");

const cursosRoutes = require("./routes/backCursosRoutes");

const app = express();

app.use(express.json());
app.use(cors());
app.use(helmet());

app.use("/cursos", cursosRoutes);

module.exports = app;