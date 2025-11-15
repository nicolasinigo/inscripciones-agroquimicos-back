const express = require('express');
const Router = express.Router();
const { crearPago } = require('../controllers/CrearPagoControllers');
const { crearPagoValidator } = require('../validators/CrearPagoValidator');

Router.post('/crear-pago',crearPagoValidator ,crearPago);

module.exports = Router;