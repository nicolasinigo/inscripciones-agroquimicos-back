const express = require("express");
const router = express.Router();

// Importar los módulos de rutas
;
const aplicadorasRoutes = require("./verE_Aplicadoras_routes");


router.use("/aplicadoras", aplicadorasRoutes);

module.exports = router;