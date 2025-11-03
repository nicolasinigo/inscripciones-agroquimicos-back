//Importo la libreria para usar excel
const ExcelJS = require("exceljs");
//Importo el modulo nativo de node para interactuar con archivos
const fs = require("fs");
//Importo modulo nativo de node para trabajar con rutas
const path = require("path");

//Funcion que crea la planilla de stock
const crearPlanillaStock = async (req, res) => {
  try {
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

    //Crea una representacion de un archivo excel en la memoria
    const excel = new ExcelJS.Workbook();
    //Agrega una hoja al excel
    const hoja = excel.addWorksheet("Planilla Stock");

    //Defino la ruta de la imagen
    const logoPath = path.join(
      __dirname,
      "../../../uploads/imagen-planilla.png"
    );

    // Logica para agregar logo al excel
    if (fs.existsSync(logoPath)) {
      //Agrego la imagen
      const logo = excel.addImage({
        filename: logoPath,
        extension: "png",
      });

      //Defino la posicion y el tamaño de la imagen
      hoja.addImage(logo, {
        tl: { col: 1, row: 1 },
        ext: { width: 300, height: 70 },
      });
    }

    // Une las celdas
    hoja.mergeCells("A6:D6");
    // Obtiene la celda principal
    const titleCell = hoja.getCell("A6");
    // Asigno el titulo
    titleCell.value = "Planilla stock";
    // Asigno la fuente y el tamaño
    titleCell.font = { bold: true, size: 18 };
    // Centro el titulo
    titleCell.alignment = { horizontal: "center", vertical: "middle" };

    // Defino los Encabezados o columnas
    const headers = [
      "Marca Comercial",
      "Principio Activo",
      "Capacidad de Envases",
      "Formulación",
    ];
    // Creo filas vacias
    hoja.addRow([]);
    // Le asigno los encabezados a las filas
    hoja.addRow(headers);

    // Guardo las la fila numero 8 con lo encabezados
    const headerRow = hoja.getRow(8);
    // Los recorro y a cada uno le agrego
    headerRow.eachCell((cell) => {
      //Fuente de letra
      cell.font = { bold: true };
      // Negrita
      cell.alignment = { horizontal: "center", vertical: "middle" };
      // Agrega borde
      cell.border = {
        top: { style: "thin" },
        left: { style: "thin" },
        bottom: { style: "thin" },
        right: { style: "thin" },
      };
    });

    // Ajuste de ancho de columnas
    hoja.columns = [{ width: 25 }, { width: 25 }, { width: 25 }, { width: 25 }];

    // Recorro el aray de datos y a cada uno
    datos.forEach((dato) => {
      // Agrego una fila
      const row = hoja.addRow([
        // Agrego los valores a la fila
        dato.marca_comercial,
        dato.principio_activo,
        dato.capacidad_envases,
        dato.formulacion,
      ]);

      // Agrego bordes para cada celda
      row.eachCell((cell) => {
        cell.border = {
          top: { style: "thin" },
          left: { style: "thin" },
          bottom: { style: "thin" },
          right: { style: "thin" },
        };
      });
    });

    // Guardo el excel en una variable
    const buffer = await excel.xlsx.writeBuffer();

    // Defino que tipo de dato estoy enviando
    res.setHeader(
      "Content-Type",
      "application/vnd.openxmlformats-officedocument.spreadsheetml.hoja"
    );

    //Le agrego un nombre
    res.setHeader(
      "Content-Disposition",
      "attachment; filename=Planilla_Stock.xlsx"
    );

    // Envio para descargarlo desde el front
    return res.send(buffer);
  } catch (error) {
    // Manejo de errores
    console.log(error);
    return res.status(500).json({ message: "Error al generar la planilla" });
  }
};

module.exports = crearPlanillaStock;
