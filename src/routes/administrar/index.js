const express = require("express")
const router = express.Router()

const administrarUsuarios = require("./adminsitrarUsuarios")

router.use("/usuarios",administrarUsuarios)

module.exports = router