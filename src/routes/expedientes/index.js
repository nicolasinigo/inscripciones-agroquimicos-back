const express = require("express")
const router = express.Router()

const expedientesRoutes = require("./ver_expedientes")
const historialExpedienteRoutes = require("./historial_expedientes")

router.use("/ver_expedientes",expedientesRoutes)

router.use("/historial_expedientes",historialExpedienteRoutes)

module.exports = router