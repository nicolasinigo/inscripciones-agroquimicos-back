const express = require("express");
const router = express.Router();
const { getAllExpedientes,getInfoExpediente,estadoExpediente } = require("../controllers/expedientesControllers");
const { estadoExpedienteValidator, idValidator } = require("../validators/expedienteValidator");
const { validarCampos } = require("../middleware/validarCampos");

router.get("/", getAllExpedientes);
router.get("/:id",idValidator,validarCampos, getInfoExpediente);
router.put("/estado/:id",estadoExpedienteValidator,validarCampos, estadoExpediente);

module.exports = router;