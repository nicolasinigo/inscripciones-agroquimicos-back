const express = require("express");
const router = express.Router();

const verifyToken = require("../../../middleware/verifyToken");
const {
  editarPago,
  desactivarPago,
  activarPago,
} = require("../../../controllers/vista_empleados/pagos/pagos");

//Ruta para editar un pago
router.put("/editar/:id_pago", verifyToken, editarPago);

//Ruta para eliminar un pago
router.put("/desactivar/:id_pago", verifyToken, desactivarPago);

//Ruta para activar un pago
router.put("/activar/:id_pago", verifyToken, activarPago);

module.exports = router;
