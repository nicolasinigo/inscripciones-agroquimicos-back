const express = require("express")
const router = express.Router()

const cursos = require("./backCursosRoutes")

router.use("/traer", cursos)

module.exports = router