const pool = require("../config/db");
const fs = require("fs");
const path = require("path");
const { PDFDocument, StandardFonts, rgb } = require("pdf-lib");

const getCertificados = async (req, res) => {
  try {
    const { id_usuario } = req.params;

    const { tipo } = req.body;

    const current_year = new Date().getFullYear();

    let consulta;

    if (tipo === "empresa") {
      consulta = `SELECT
      YEAR(e.fecha_creacion_empresa) AS anio,
      a.id_asesor,
      a.nombre_y_apellido_asesor
      FROM empresas e
      JOIN asesor_empresa ae ON ae.id_empresa = e.id_empresa
      JOIN asesores a ON a.id_asesor = ae.id_asesor
      WHERE e.id_usuario = ?
      AND YEAR(e.fecha_creacion_empresa) = ?`;
    } else if (tipo === "asesor") {
      consulta = `SELECT
      YEAR(a.fecha_creacion_asesor) AS anio
      FROM asesores a
      WHERE a.id_usuario = ?
      AND YEAR(a.fecha_creacion_asesor) = ?
      `;
    } else {
      return res.status(400).json({ message: "Tipo incorrecto" });
    }

    const [rows] = await pool.query(consulta, [id_usuario, current_year]);

    if (rows.length === 0) {
      return res.status(404).json({
        message: "No se encontraron certificados asociados a la empresa",
      });
    }

    return res.status(200).json(rows);
  } catch (error) {
    console.log("Error al traer los certificados: " + error);
    return res.status(500).json({
      message: "Error al traer los certificados, intentelo de nuevo mas tarde",
    });
  }
};

//Descargar certificado de empresa
const descargarCertificado = async (req, res) => {
  try {
    const { id_usuario } = req.params;

    const { anio2, id_asesor } = req.body;

    //Consulta SQL real
    const consulta = `
             select 
                e.nombre_empresa as razon_social,
                e.cuit_empresa as cuit,
                e.domicilio_legal_empresa as direccion,
                e.localidad_empresa as localidad,
                e.subtipo_empresa as categoria,
                e.id_empresa as registro_empresa,
                a.nombre_y_apellido_asesor as asesor_tecnico,
                a.id_asesor as registro_asesor,
                YEAR(e.fecha_creacion_empresa) as periodo_habilitacion
            from empresas e 
            join asesor_empresa ae on ae.id_empresa=e.id_empresa
            join asesores a on a.id_asesor=ae.id_asesor
            where e.id_usuario = ?
            and YEAR(e.fecha_creacion_empresa) = ?
            and a.id_asesor = ?;
        `;

    //Ejecutar query
    const [rows] = await pool.query(consulta, [id_usuario, anio2, id_asesor]);
    if (rows.length === 0) {
      return res.status(404).json({ message: "No se encontraron datos" });
    }

    const datos = rows[0];

    //Ruta a la plantilla PDF
    const pdfPath = path.join(
      __dirname,
      "..",
      "uploads",
      "certificado",
      "CERTIFICADOS COMERCIALIZADOR.pdf"
    );

    //Cargar PDF
    const existingPdfBytes = fs.readFileSync(pdfPath);
    const pdfDoc = await PDFDocument.load(existingPdfBytes);

    const page = pdfDoc.getPages()[0];
    const font = await pdfDoc.embedFont(StandardFonts.Helvetica);
    const fontBold = await pdfDoc.embedFont(StandardFonts.HelveticaBold);
    const size = 12;

    //Formateo de fechas
    const fechaPeriodo = new Date(datos.periodo_habilitacion);
    const anio = datos.periodo_habilitacion;

    const anioActual = new Date().getFullYear();
    const validoHasta = (datos.periodo_habilitacion + 1).toString();

    //Ingresa datos dentro del PDF
    page.drawText(datos.razon_social, {
      x: 225,
      y: 366,
      size: 20,
      font: fontBold,
    }); //RAZON SOCIAL
    page.drawText(datos.cuit, { x: 150, y: 333, size: 20, font: fontBold }); //CUIT
    page.drawText(datos.direccion, {
      x: 190,
      y: 300,
      size: 20,
      font: fontBold,
    }); //DIRECCION
    page.drawText(datos.localidad, {
      x: 200,
      y: 266,
      size: 20,
      font: fontBold,
    }); //LOCALIDAD
    page.drawText(datos.categoria, {
      x: 200,
      y: 232,
      size: 20,
      font: fontBold,
    }); //CATEGORIA
    page.drawText(`N°${String(datos.registro_empresa)}`, {
      x: 180,
      y: 198,
      size: 20,
      font: fontBold,
    }); //N° REGISTRO
    page.drawText(`Ing. Agr. ${datos.asesor_tecnico}`, {
      x: 245,
      y: 165,
      size: 20,
      font: fontBold,
    }); //ASESOR TECNICO
    page.drawText(`N°${String(datos.registro_asesor)}`, {
      x: 175,
      y: 130,
      size: 20,
      font: fontBold,
    }); //N° REGISTRO ASESOR
    page.drawText(`${anio}`, {
      x: 318,
      y: 95,
      size: 20,
      font: fontBold,
    }); //PERIODO DE HABILITACION
    page.drawText(`31/05/${validoHasta}`, {
      x: 220,
      y: 62,
      size: 20,
      font: fontBold,
    }); //VALIDO HASTA

    //Guardar PDF
    const pdfBytes = await pdfDoc.save();

    res.setHeader("Content-Type", "application/pdf");
    res.setHeader(
      "Content-Disposition",
      "attachment; filename=certificado.pdf"
    );

    return res.send(Buffer.from(pdfBytes));
  } catch (error) {
    console.log("Error al descargar certificado de una empresa: " + error);
    return res.status(500).json({ message: "Error generando certificado" });
  }
};

const descargarCertificadoAsesor = async (req, res) => {
  try {
    const { id_usuario } = req.params;

    const { anio2 } = req.body;

    //Consulta SQL real
    const consulta = `
            select 
            a.nombre_y_apellido_asesor as razon_social,
            a.dni_asesor as dni,
            a.domicilio_asesor as direccion,
            a.id_asesor as registro,
            YEAR(a.fecha_creacion_asesor) as periodo_habilitacion
            from asesores a 
            WHERE a.id_usuario = ? 
            AND YEAR(a.fecha_creacion_asesor) = ?
        `;

    //Ejecutar query
    const [rows] = await pool.query(consulta, [id_usuario, anio2]);
    if (rows.length === 0) {
      return res.status(404).json({ message: "No se encontraron datos" });
    }

    const datos = rows[0];

    //Ruta a la plantilla PDF
    const pdfPath = path.join(
      __dirname,
      "..",
      "uploads",
      "certificado",
      "CERTIFICADOS ASESORES.pdf"
    );

    //Cargar PDF
    const existingPdfBytes = fs.readFileSync(pdfPath);
    const pdfDoc = await PDFDocument.load(existingPdfBytes);

    const page = pdfDoc.getPages()[0];
    const font = await pdfDoc.embedFont(StandardFonts.Helvetica);
    const fontBold = await pdfDoc.embedFont(StandardFonts.HelveticaBold);
    const size = 12;

    //Formateo de fechas
    const fechaPeriodo = new Date(datos.periodo_habilitacion);
    const periodoFormateado = fechaPeriodo.toISOString().split("T")[0];

    const anio = datos.periodo_habilitacion;

    const anioActual = new Date().getFullYear();
    const validoHasta = (datos.periodo_habilitacion + 1).toString();

    //Ingresa datos dentro del PDF
    page.drawText(datos.razon_social, {
      x: 275,
      y: 323,
      size: 20,
      font: fontBold,
    }); //RAZON SOCIAL
    page.drawText(datos.dni, { x: 125, y: 293, size: 20, font: fontBold }); //CUIT
    page.drawText(datos.direccion, {
      x: 185,
      y: 260,
      size: 20,
      font: fontBold,
    }); //DIRECCION
    page.drawText("San Miguel de Tucuman", {
      x: 190,
      y: 224,
      size: 20,
      font: fontBold,
    }); //LOCALIDAD
    page.drawText("Asesor Independiente", {
      x: 190,
      y: 188,
      size: 20,
      font: fontBold,
    }); //CATEGORIA
    page.drawText(`N°${String(datos.registro)}`, {
      x: 175,
      y: 155,
      size: 20,
      font: fontBold,
    }); //N° REGISTRO
    page.drawText(`${anio}`, {
      x: 320,
      y: 122,
      size: 20,
      font: fontBold,
    }); //PERIODO DE HABILITACION
    page.drawText(`31/05/${validoHasta}`, {
      x: 220,
      y: 88,
      size: 20,
      font: fontBold,
    }); //VALIDO HASTA

    //Guardar PDF
    const pdfBytes = await pdfDoc.save();

    res.setHeader("Content-Type", "application/pdf");
    res.setHeader(
      "Content-Disposition",
      "attachment; filename=certificado.pdf"
    );

    return res.send(Buffer.from(pdfBytes));
  } catch (error) {
    console.log("Error generando un certificado de un asesor: " + error);
    return res.status(500).json({ message: "Error generando certificado" });
  }
};

module.exports = {
  descargarCertificado,
  descargarCertificadoAsesor,
  getCertificados,
};
