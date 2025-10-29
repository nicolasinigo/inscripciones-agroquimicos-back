const express = require("express");
const { AllempresasComercializadoras, getComercializadorasAutorizadasEsteAnio, getComercializadorasAutorizadasaniosanteriores, getInfoEmpresaComercializadora } = require("../controllers/verE_Comercializadoras_controllers");
const router = express.Router();


router.get("/comercializadoras",AllempresasComercializadoras);
router.get("/comerciliazadorasAutorizadasEsteAnio",getComercializadorasAutorizadasEsteAnio)
router.get("/comercilizadorasautorizadasAniosAnteriores",getComercializadorasAutorizadasaniosanteriores)
router.get("/comercializadoras/:id",getInfoEmpresaComercializadora)


module.exports=router;
