const express = require("express");
const router = express.Router();

// Importar los módulos de rutas
;
const aplicadorasRoutes = require("./ver_Aplicadoras_routes");


router.use("/aplicadoras", aplicadorasRoutes);

module.exports = router;