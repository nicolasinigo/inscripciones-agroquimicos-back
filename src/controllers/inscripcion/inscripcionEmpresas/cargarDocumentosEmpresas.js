const cargarDeclaracionComercializadora = require("../../../utils/cargarPDF/comercializadoras");

const cargarDeclaracionAplicadora = require("../../../utils/cargarPDF/aplicadoras");

const cargarDeclaracionAsesor = require("../../../utils/cargarPDF/asesores")

const cargarToxicologicaRoja = require("../../../utils/cargarPDF/toxicologicaRoja");

const cargarPlanillaStock = require("../../../utils/cargarPDF/planillaStock")

const cargarDeclaracionCIAZT = require("../../../utils/cargarPDF/CIAZT")

const cargarContratoSocietarioEstatuto = require("../../../utils/cargarPDF/contratoSocietarioEstatuto")

const cargarHabilitacionMunicipalComunal = require("../../../utils/cargarPDF/habilitacionMunicipalComunal")

const cargarComprobante = require("../comprobante")

module.exports = {
  cargarDeclaracionAplicadora,
  cargarDeclaracionAsesor,
  cargarDeclaracionComercializadora,
  cargarPlanillaStock,
  cargarToxicologicaRoja,
  cargarDeclaracionCIAZT,
  cargarContratoSocietarioEstatuto,
  cargarHabilitacionMunicipalComunal,
  cargarComprobante
};
