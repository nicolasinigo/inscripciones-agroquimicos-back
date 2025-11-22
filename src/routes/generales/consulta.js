const express = require("express")
const router = express.Router()

const { enviarConsulta } = require("../../controllers/generales/consulta")

router.post("/",enviarConsulta)

module.exports = router