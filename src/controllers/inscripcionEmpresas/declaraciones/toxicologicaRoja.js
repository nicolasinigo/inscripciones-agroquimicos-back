const fs = require("fs");
const path = require("path");
const { PDFDocument, rgb } = require("pdf-lib");
const pool = require("../../../config/db");

//Generar declaracion jurada de comercializadoras
const declaracionToxicologicaRoja = async (req, res) => {
  // Defino la ruta en la que esta guardado el pdf de prueba
  const filePath = path.join(
    __dirname,
    "../../../uploads/Declaracion-banda-toxicologica-roja.pdf"
  );

  // Lo leo para definir que lo estoy usando
  const pdfBytes = fs.readFileSync(filePath);

  // Enviar PDF al cliente para descargar
  res.setHeader("Content-Type", "application/pdf");
  res.setHeader(
    "Content-Disposition",
    `attachment; filename=Declaracion-banda-toxicologica-roja.pdf`
  );

  return res.send(Buffer.from(pdfBytes));
};

module.exports = declaracionToxicologicaRoja