const express = require("express")
const router = express.Router()

const estado_usuario = require("./estado_usuario")

router.use("/estado_usuario",estado_usuario)

module.exports = router