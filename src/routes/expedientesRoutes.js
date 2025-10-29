const express = require("express");
const router = express.Router();
const { getAllExpedientes,getInfoExpediente,estadoExpediente } = require("../controllers/expedientesControllers");

router.get("/", getAllExpedientes);
router.get("/:id", getInfoExpediente);
router.put("/estado/:id", estadoExpediente);

module.exports = router;