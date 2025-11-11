const express = require("express");
const Router = express.Router();
const { getCursos } = require("../../controllers/backCursosControllers");
const {verifyToken} = require("../../middleware/verifyToken");

Router.get("/", verifyToken, getCursos);

module.exports = Router;
