const express = require("express");
const router = express.Router();

const recibirPdf = require("../../middleware/upload");

const verifyToken = require("../../middleware/verifyToken");

const {} = require("../../controllers/inscripcionEmpresas")

//Ruta para cargar el pdf de delcaracion de comercializadora
router.post(
  "/pdf/declaracionComercializadora",
  verifyToken,
  recibirPdf,

);
