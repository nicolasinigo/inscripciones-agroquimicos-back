const express = require("express");
const { AllempresasAplicadoras, getAplicadorasAutorizadasEsteAnio, getAplicadorasAutorizadasaniosanteriores, getInfoEmpresaAplicadoras } = require("../controllers/verE_Aplicadoras_controllers");
const router = express.Router();

router.get("/",AllempresasAplicadoras)
router.get("/AutorizadasEsteAnio", getAplicadorasAutorizadasEsteAnio)
router.get("/AutorizadasAniosAnteriores", getAplicadorasAutorizadasaniosanteriores)
router.get("/:id",getInfoEmpresaAplicadoras)



module.exports=router;