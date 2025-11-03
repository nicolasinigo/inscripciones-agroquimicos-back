const ExcelJS = require("exceljs");
const fs = require("fs");
const { generarPlanillaStock } = require("../generarPDFEmpresas");

async function crearPlanillaStock() {
  // Ejemplo de datos:
  const datos = [
    {
      marca_comercial: "AgroPlus",
      principio_activo: "Glifosato",
      capacidad_envases: "1L",
      formulacion: "SL",
    },
    {
      marca_comercial: "CampoFuerte",
      principio_activo: "Atrazina",
      capacidad_envases: "5L",
      formulacion: "SC",
    },
  ];

  const workbook = new ExcelJS.Workbook();
  const sheet = workbook.addWorksheet("Planilla Stock");

  // --- Agregar logo (opcional, local) ---
  const logoPath = "./public/images/logo.png"; // o donde lo tengas guardado
  if (fs.existsSync(logoPath)) {
    const logo = workbook.addImage({
      filename: logoPath,
      extension: "png",
    });

    sheet.addImage(logo, {
      tl: { col: 0.3, row: 0.3 },
      ext: { width: 200, height: 60 },
    });
  }

  // --- Título ---
  sheet.mergeCells("A6:D6");
  const titleCell = sheet.getCell("A6");
  titleCell.value = "Planilla stock";
  titleCell.font = { bold: true, size: 18 };
  titleCell.alignment = { horizontal: "center", vertical: "middle" };

  // --- Encabezados ---
  const headers = [
    "Marca Comercial",
    "Principio Activo",
    "Capacidad de Envases",
    "Formulación",
  ];
  sheet.addRow([]);
  sheet.addRow(headers);

  const headerRow = sheet.getRow(8);
  headerRow.eachCell((cell) => {
    cell.font = { bold: true };
    cell.alignment = { horizontal: "center", vertical: "middle" };
    cell.border = {
      top: { style: "thin" },
      left: { style: "thin" },
      bottom: { style: "thin" },
      right: { style: "thin" },
    };
  });

  // --- Agregar datos dinámicos ---
  datos.forEach((item) => {
    sheet.addRow([
      item.marca_comercial,
      item.principio_activo,
      item.capacidad_envases,
      item.formulacion,
    ]);
  });

  // --- Ajuste de ancho ---
  sheet.columns = [{ width: 25 }, { width: 25 }, { width: 25 }, { width: 25 }];

  // --- Guardar ---
  await workbook.xlsx.writeFile("Planilla_Stock.xlsx");
  console.log("✅ Planilla creada correctamente con datos");
}

module.exports = crearPlanillaStock;
