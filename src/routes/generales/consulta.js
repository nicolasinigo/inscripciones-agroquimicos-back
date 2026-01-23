const express = require("express")
const router = express.Router()

const { enviarConsulta,enviarNotificacionExpediente } = require("../../controllers/generales/consulta")

router.post("/",enviarConsulta)
router.post("/notificar_expediente",enviarNotificacionExpediente)

module.exports = router