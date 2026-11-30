const multer = require("multer");
const path = require("path");
const fs = require("fs");
const { randomUUID } = require("crypto");

// Carpeta donde se almacenarán las imágenes
const carpetaCursos = path.join(
  process.cwd(),
  "uploads",
  "cursos"
);

// Crear la carpeta si no existe
fs.mkdirSync(carpetaCursos, { recursive: true });

// Configuración del almacenamiento
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, carpetaCursos);
  },

  filename: (req, file, cb) => {
    const extension = path.extname(file.originalname).toLowerCase();

    const nombreArchivo = `${randomUUID()}${extension}`;

    cb(null, nombreArchivo);
  },
});

// Validación del archivo
const fileFilter = (req, file, cb) => {
  const tiposPermitidos = [
    "image/jpeg",
    "image/png",
    "image/webp",
  ];

  if (tiposPermitidos.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(new Error("Formato de imagen no permitido"));
  }
};

const uploadCursos = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: 5 * 1024 * 1024, // 5 MB
    files: 1,
  },
});

module.exports = uploadCursos;
