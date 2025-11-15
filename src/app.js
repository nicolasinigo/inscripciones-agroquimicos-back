const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const dotenv = require("dotenv");
dotenv.config();

const CrearPagoRouter = require("./routes/CrearPagoRouter");

const app = express();

app.use(express.json());
app.use(cors());
app.use(helmet());


app.use("/api", CrearPagoRouter);

module.exports = app;