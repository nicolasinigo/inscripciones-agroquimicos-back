const express = require('express');
const router = express.Router();

const {getIngresos, getMesesDisponibles, getAñosDisponibles} = require('../../controllers/ingresos/IngresosController');
    
router.get('/', getIngresos);
router.get('/meses-disponibles', getMesesDisponibles);
router.get('/anios-disponibles', getAñosDisponibles);

module.exports = router;