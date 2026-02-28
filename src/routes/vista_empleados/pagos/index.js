const express = require("express");
const router = express.Router();


const pagosRoutes = require("./pagosRoutes");
const verifyToken = require("../../../middleware/verifyToken");

//Ruta para usar pagos
router.use("/usar", verifyToken, pagosRoutes);

module.exports = router