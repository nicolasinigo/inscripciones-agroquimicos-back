const express = require("express");
const router = express.Router();
const {
  verificarAutorizacion,
  verificarPagos,
} = require("../controllers/verificarAutorizacionControllers");

router.get("/verificar-autorizacion/:id", verificarAutorizacion);
router.get("/verificar-pagos/:id", verificarPagos);

module.exports = router;
