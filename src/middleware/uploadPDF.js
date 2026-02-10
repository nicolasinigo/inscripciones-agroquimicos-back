const fs = require("fs");
const { supabase } = require("../config/supabase");

const uploadPdf = async (req, res, next) => {
  try {
    if (!req.file) throw new Error("No se recibió archivo");

    const tipo = req.body?.tipo || req.headers["x-tipo"];
    if (!tipo) throw new Error("No se recibió el tipo de documento");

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
    };

    const folder = folderMap[tipo];
    if (!folder) throw new Error("Tipo de documento inválido");

    const filePath = req.file.path;
    const fileName = req.file.originalname.replace(".pdf", "") + ".pdf";
    const fileData = fs.readFileSync(filePath);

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
