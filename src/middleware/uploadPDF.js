const fs = require("fs");
const path = require("path");
const pool = require("../config/db");

const uploadPdf = async (req, res, next) => {

  try {
    const id_documento = req.headers["x-id_documento"];

    let fileName;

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
      comprobante_multa: "comprobantes_multa",
      contrato_societario_estatuto: "contrato_societario_estatuto",
      habilitacion_municipal_comunal: "habilitacion_municipal_comunal"
    };

    const folder = folderMap[tipo];
    if (!folder) throw new Error("Tipo de documento inválido");

    let oldLinkDocumento = null;

    if (id_documento) {
      const consulta = `
      SELECT nombre_documento, link_documento
      FROM documentos
      WHERE id_documento = ?`;

      const [rows] = await pool.query(consulta, [id_documento]);

      if (!rows.length) {
        throw new Error("No se encontró el documento");
      }

      oldLinkDocumento = rows[0].link_documento;
      fileName = req.file.originalname;

      if (tipo === "comprobante") {
        const ext = path.extname(fileName);
        const baseName = ext ? fileName.slice(0, -ext.length) : fileName;
        const regex = /-v(\d+)$/;
        const match = baseName.match(regex);

        const versionedBase = match
          ? baseName.replace(regex, `-v${parseInt(match[1], 10) + 1}`)
          : `${baseName}-v1`;

        fileName = `${versionedBase}.pdf`;
      } else if (!fileName.toLowerCase().endsWith(".pdf")) {
        fileName += ".pdf";
      }
    } else {
      fileName = req.file.originalname;

      if (!fileName.toLowerCase().endsWith(".pdf")) {
        fileName += ".pdf";
      }
    }

    // --------------------------------
    // Crear carpeta destino
    // --------------------------------

    const carpetaDocumentos = path.join(
      __dirname,
      "..",
      "documentos"
    );

    const carpetaDestino = path.join(
      carpetaDocumentos,
      folder
    );

    fs.mkdirSync(carpetaDestino, { recursive: true });

    // --------------------------------
    // Ruta final del archivo
    // --------------------------------

    const rutaDestino = path.join(
      carpetaDestino,
      fileName
    );

    // --------------------------------
    // Mover archivo desde tmp/
    // --------------------------------

    fs.renameSync(
      req.file.path,
      rutaDestino
    );

    // --------------------------------
    // Guardar información para el controller
    // --------------------------------

    req.documentData = {
      folder,
      fileName,
      rutaBucket: `${folder}/${fileName}`,
      oldLinkDocumento,
    };



    next();
  } catch (err) {

    // Intentar eliminar archivo temporal
    if (
      req.file?.path &&
      fs.existsSync(req.file.path)
    ) {
      fs.unlinkSync(req.file.path);
    }

    res.status(500).json({
      error: err.message
    });
  }
};

module.exports = uploadPdf;
