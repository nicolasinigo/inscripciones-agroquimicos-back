const express = require("express");
const router = express.Router();

const {getHistorialMultas} = require("../../controllers/historial/HistorialControllers");

router.get("/multas", getHistorialMultas);

module.exports = router;