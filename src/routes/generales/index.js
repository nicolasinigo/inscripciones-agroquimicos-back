const express = require("express")
const router = express.Router()

const consulta = require("./consulta")

router.use("/consulta",consulta)

module.exports = router