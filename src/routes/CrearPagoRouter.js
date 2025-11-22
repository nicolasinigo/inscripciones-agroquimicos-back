const express = require('express');
const Router = express.Router();
const { crearPago } = require('../controllers/CrearPagoControllers');
const { crearPagoValidator } = require('../validators/CrearPagoValidator');
const verifyToken = require('../middleware/verifyToken');

Router.post('/crear-pago',verifyToken,crearPagoValidator ,crearPago);

module.exports = Router;