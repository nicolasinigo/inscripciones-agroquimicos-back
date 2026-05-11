const express = require('express');
const router = express.Router();

const {getIngresos} = require('../../controllers/ingresos/IngresosController');

router.get('/', getIngresos);

module.exports = router;