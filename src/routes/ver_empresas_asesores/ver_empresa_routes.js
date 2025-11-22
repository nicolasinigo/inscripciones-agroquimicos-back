const express = require("express");

const { getInfoEmpresaComercializadora,getAllEmpresas } = require("../../controllers/empresa");

const router = express.Router();

const  verifyToken  = require("../../middleware/verifyToken");

const { validateInput } = require("../../middleware/validationMiddleware");

const { validateId } = require("../../validators/validateId");

//Ruta para traer informacion de una empresa
router.get(
  "/traerUn:id_empresa",
  verifyToken,
  validateId,
  validateInput,
  getInfoEmpresaComercializadora
);

router.get(
  "/traerTodas",
  verifyToken,
  getAllEmpresas
);

module.exports = router;
