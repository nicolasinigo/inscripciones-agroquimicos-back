const express = require("express");
const cors = require("cors");
const helmet = require("helmet");

const verAsesoresRoutes = require("./routes/verAsesoresRoutes");

const app = express();

app.use(express.json());
app.use(cors());
app.use(helmet());

app.use("/asesores", verAsesoresRoutes);

module.exports = app;