const express = require("express")
const router = express.Router()

const cursos = require("./backCursosRoutes")

router.use("/", cursos)

module.exports = router