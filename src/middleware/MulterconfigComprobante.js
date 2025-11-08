const multer = require("multer");
const path = require("path");

// Carpeta donde se guardarán los comprobantes
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, "src/uploads/comprobantes"); 
  },
  filename: function (req, file, cb) {
    const uniqueSuffix = Date.now() + "-" + Math.round(Math.random() * 1e9);
    const ext = path.extname(file.originalname);
    cb(null, "comprobante-" + uniqueSuffix + ext);
  },
});

const fileFilter = (req, file, cb) => {
  const allowed = ["image/png", "image/jpg", "image/jpeg", "application/pdf"];
  if (allowed.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(new Error("Formato no permitido"), false);
  }
};

const uploadComprobante = multer({ storage, fileFilter });

module.exports = { uploadComprobante };


