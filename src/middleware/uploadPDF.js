const fs = require("fs");
const { supabase } = require("../config/supabase");
const pool = require("../config/db");

const uploadPdf = async (req, res, next) => {
  try {
    const id_documento = req.headers["x-id_documento"];

    let fileName;

    if (!req.file) throw new Error("No se recibió archivo");

    const tipo = req.body?.tipo || req.headers["x-tipo"];
    if (!tipo) throw new Error("No se recibió el tipo de documento");

    console.log(tipo);

    const folderMap = {
      asesor_tecnico: "asesores",
      declaracion_toxicologica: "toxicologicaRoja",
      planilla_stock: "planillaStock",
      aplicadoras: "aplicadoras",
      asesores: "asesores",
      comercializadoras: "comercializadoras",
      planillaStock: "planillaStock",
      toxicologicaRoja: "toxicologicaRoja",
      declaracion_CIAZT: "CIAZT",
      comprobante: "comprobantes",
      comprobante_multa: "comprobantes_multa",
    };

    const folder = folderMap[tipo];
    if (!folder) throw new Error("Tipo de documento inválido");

    const filePath = req.file.path;
    const fileData = fs.readFileSync(filePath);

    if (id_documento) {
      const consulta = `
      SELECT nombre_documento
      FROM documentos
      WHERE id_documento = ?`;

      const [rows] = await pool.query(consulta, [id_documento]);

      fileName = rows[0].nombre_documento;

      if (tipo === "comprobante") {
        console.log("Entre a if comprobante");
        const regex = /-v(\d+)$/;
        const match = fileName.match(regex);

        if (match) {
          const numeroActual = parseInt(match[1], 10);
          console.log("numero actual: " + numeroActual);

          fileName = fileName.replace(regex, `-v${numeroActual + 1}`);
        } else {
          fileName = `${fileName}-v1`;
        }
      }
    } else {
      fileName = req.file.originalname.replace(".pdf", "") + ".pdf";
    }

    console.log(fileName);

    const { data, error } = await supabase.storage
      .from("documentos")
      .upload(`${folder}/${fileName}`, fileData, {
        contentType: "application/pdf",
        upsert: true,
      });

    fs.unlinkSync(filePath);

    if (error) throw error;

    req.supabaseData = {
      folder,
      fileName,
      rutaBucket: `${folder}/${fileName}`,
    };

    next();
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
};

module.exports = uploadPdf;
