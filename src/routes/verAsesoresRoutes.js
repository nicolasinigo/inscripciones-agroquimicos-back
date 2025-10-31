const express = require("express");
const router = express.Router();
const { verAsesores, verAsesoresNoAutorizados,infoAsesorEmpresa } = require("../controllers/verAsesoresControllers");
const { validateIdAsesor } = require("../validators/verAsesoresValidator");
const {validarCampos} = require("../middleware/validarCompas");

// Rutas para ver asesores

router.get("/autorizados", verAsesores);
router.get("/no-autorizados", verAsesoresNoAutorizados);
router.get("/info/:id_asesor",validateIdAsesor,validarCampos, infoAsesorEmpresa);

module.exports = router;