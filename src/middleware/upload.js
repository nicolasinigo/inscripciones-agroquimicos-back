const multer = require("multer");
const path = require("path");
const fs = require("fs");

const ruta = path.join(__dirname, "../uploads");

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    let tipo = req.headers["x-tipo"] || req.query.tipo || req.body?.tipo;
    let destination;

    if (tipo === "asesor_tecnico") {
      tipo = "asesores";
    }

    if (tipo === "declaracion_toxicologica") {
      tipo = "toxicologicaRoja";
    }

    if (tipo === "planilla_stock") {
      tipo = "planillaStock";
    }

    if (tipo === "aplicadoras") {
      destination = path.join(ruta, "aplicadoras");
    } else if (tipo === "asesores") {
      destination = path.join(ruta, "asesores");
    } else if (tipo === "comercializadoras") {
      destination = path.join(ruta, "comercializadoras");
    } else if (tipo === "planillaStock") {
      destination = path.join(ruta, "planillaStock");
    } else if (tipo === "toxicologicaRoja") {
      destination = path.join(ruta, "toxicologicaRoja");
    } else if (tipo === "declaracion_CIAZT") {
      destination = path.join(ruta, "CIAZT");
    } else if (tipo === "comprobante") {
      destination = path.join(ruta, "comprobantes");
    }

    // ✅ crear carpeta si no existe
    if (!fs.existsSync(destination)) {
      fs.mkdirSync(destination, { recursive: true });
    }

    cb(null, destination);
  },

  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname); // ".pdf"
    const nombreBase = path.basename(file.originalname, ext); // nombre sin extensión

    const hoy = new Date();
    const dia = String(hoy.getDate()).padStart(2, "0");
    const mes = String(hoy.getMonth() + 1).padStart(2, "0"); // Enero = 0
    const anio = hoy.getFullYear();

    const fecha = `${dia}-${mes}-${anio}`; // "13-11-2025"

    cb(null, `${nombreBase}_${fecha}${ext}`);
  },
});

const fileFilter = (req, file, cb) => {
  if (file.mimetype === "application/pdf") {
    return cb(null, true);
  }
  cb(
    new multer.MulterError("LIMIT_UNEXPECTED_FILE", "Solo PDF permitidos"),
    false
  );
};

const upload = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: 10 * 1024 * 1024,
  },
});

module.exports = upload;
