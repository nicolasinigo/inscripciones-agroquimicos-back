const express = require("express");
const Router = express.Router();
const { getCursos } = require("../controllers/backCursosControllers");

Router.get("/", getCursos);

module.exports = Router;