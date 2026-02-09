const express = require("express");
const router = express.Router();
const {enviarMailGlobal} = require ("../../controllers/mailGlobal/enviarMailglobal.js");
const verifyToken = require("../../middleware/verifyToken");

router.post("/mailGlobal",verifyToken, enviarMailGlobal);

module.exports = router;
