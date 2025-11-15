const fs = require("fs");
const path = require("path");
const { PDFDocument, rgb } = require("pdf-lib");
const pool = require("../../config/db");

//Generar declaracion jurada de comercializadoras
const declaracionToxicologicaRoja = async (req, res) => {
  
  const { id_empresa } = req.params;

  if (!id_empresa) {
    return res
      .status(500)
      .json({
        message:
          "Error al intentar generar la declaracion de toxicologica roja",
        error: "No se incluyo el id_empresa en los parametros",
      });
  }

  const consultaNombreEmpresa = `SELECT nombre_empresa FROM empresas
  WHERE id_empresa = ?`;

  const [respuestaNombreEmpresa] = await pool.query(consultaNombreEmpresa, [
    id_empresa,
  ]);

  if (respuestaNombreEmpresa.length === 0) {
    return res
      .status(404)
      .json({ message: "Este usuario no tiene empresas vinculados" });
  }

  const { nombre_empresa } = respuestaNombreEmpresa[0];

  // Defino la ruta en la que esta guardado el pdf de prueba
  const filePath = path.join(
    __dirname,
    "../../documents/Declaracion-banda-toxicologica-roja.pdf"
  );

  // Lo leo para definir que lo estoy usando
  const pdfBytes = fs.readFileSync(filePath);

  // Enviar PDF al cliente para descargar
  res.setHeader("Content-Type", "application/pdf");
  res.setHeader(
    "Content-Disposition",
    `attachment; filename=Declaracion-banda-toxicologica-roja-${nombre_empresa}.pdf`
  );

  // 👇 Esta línea es clave
  res.setHeader("Access-Control-Expose-Headers", "Content-Disposition");

  return res.send(Buffer.from(pdfBytes));
};

module.exports = declaracionToxicologicaRoja;
