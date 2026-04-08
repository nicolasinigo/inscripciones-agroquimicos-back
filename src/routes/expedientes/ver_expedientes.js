const express = require("express");
const router = express.Router();

const {
  getAnioYMes,
  getAllExpedientes,
  getInfoExpediente,
  estadoPagoExpediente,
  getExpedientesImpagos,
  estadoNotoficacionExpediente,
  cambiarMontoPagoExpediente,
  traerTodosExpedientesEmpresa,
  createExpediente,
  notificarExpediente,
  getBuscadorExpedientes,
  handleActivacion,
  editarExpediente,
  getAllExpedientes2,
  getAnioYMes2,
} = require("../../controllers/expedientesControllers");

const {
  estadoExpedienteValidator,
  estadoNotificacionExpedienteValidator,
  idValidator,
  id_empresaValidator,
} = require("../../validators/expedienteValidator");

const { validateInput } = require("../../middleware/validationMiddleware");

const verifyToken = require("../../middleware/verifyToken");

const expedientes_pagos = require("./expedientes_admin/expedientes_pagos");

const expedientes_sin_pagos = require("./expedientes_admin/expedientes_sin_pagos");

//Ruta para traer los años y meses de expedientes por tipo y subtipo
router.post("/anio_y_meses", verifyToken, getAnioYMes);

//Ruta para traer los años y meses de expedientes sin importar tipos
router.get("/anio_y_meses2", verifyToken, getAnioYMes2);

//Ruta para traer todos los expedientes sin importar tipos
router.post("/get_all_expedientes", verifyToken, getAllExpedientes2);

//Ruta para traer todos los expedientes en estado de revision
router.post("/en_revision", verifyToken, getAllExpedientes);

//Ruta para traer todos los expedientes impagos
router.get("/impagos", verifyToken, getExpedientesImpagos);

//ruta para el buscador de expedientes por nombre de empresa
router.get("/buscadorNombre", verifyToken, getBuscadorExpedientes);

//Ruta para traer la info de un expediente
router.get("/:id", verifyToken, idValidator, validateInput, getInfoExpediente);

//Ruta para cambiar el estado de pago de un expediente
router.put(
  "/estado/:id_pago_expediente",
  verifyToken,
  estadoExpedienteValidator,
  validateInput,
  estadoPagoExpediente
);

//ruta para cambiar el estado de notificacion de un expediente
router.put(
  "/estadoNotificacion/:id_expediente",
  verifyToken,
  estadoNotificacionExpedienteValidator,
  validateInput,
  estadoNotoficacionExpediente
);

//ruta para cambiar el monto de pago de un expediente
router.put("/monto/:id_expediente", verifyToken, cambiarMontoPagoExpediente);

//ruta para notificar un expediente
router.put("/notificar/:id_expediente", verifyToken, notificarExpediente);

//ruta para traer todos los expedientes de una empresa
router.get(
  "/todos/:id_empresa",
  verifyToken,
  id_empresaValidator,
  validateInput,
  traerTodosExpedientesEmpresa
);

//ruta para crear un expediente
router.post("/create/:id_empresa", verifyToken, createExpediente);

//Ruta para activar o desactivar el expediente
router.put("/handle_activacion/:id_multa", verifyToken, handleActivacion);

//Ruta para editar un expediente
router.put("/editar/:id_expediente", verifyToken, editarExpediente);

//Ruta para traer los expedientes pagos
router.use("/pagos", verifyToken, expedientes_pagos);

//Ruta para traer los expedientes impagos
router.use("/sin_pagos", verifyToken, expedientes_sin_pagos);

module.exports = router;
