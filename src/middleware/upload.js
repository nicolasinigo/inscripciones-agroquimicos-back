const multer = require("multer");
const path = require("path");
const fs = require("fs");

const ruta = path.join(__dirname, "../uploads");

const storage = multer.diskStorage(
  multer.diskStorage({
    destination: (req, file, cb) => {
      const tipo = req.body.tipo;
      let destination;

      if (tipo === "aplicadoras") {
        destination = path.join(ruta, "/aplicadoras");
      } else if (tipo === "asesores") {
        destination = path.join(ruta, "/asesores");
      } else if (tipo === "comercializadoras") {
        destination = path.join(ruta, "/comercializadoras");
      } else if (tipo === "planillaStock") {
        destination = path.join(ruta, "/planillaStock");
      } else if (tipo === "toxicologicaRoja") {
        destination = path.join(ruta, "/toxicologicaRoja");
      }
    },
    filename: (req, file, cb) => {
      const ext = path.extname(file.originalname);
      cb(null, Date.now() + ext);
    },
  })
);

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
