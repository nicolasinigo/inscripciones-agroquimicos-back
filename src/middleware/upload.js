// const multer = require("multer");
// const path = require("path");
// const fs = require("fs");
// const pool = require("../config/db");

// let ruta = path.join(__dirname, "../uploads");

// const storage = multer.diskStorage({
//   destination: async (req, file, cb) => {
//     const id_documento = req.headers["x-id_documento"];

//     console.log(id_documento);

//     let destination;

//     let tipo = req.headers["x-tipo"] || req.query.tipo || req.body?.tipo;

//     if (tipo === "asesor_tecnico") {
//       tipo = "asesores";
//     }

//     if (tipo === "declaracion_toxicologica") {
//       tipo = "toxicologicaRoja";
//     }

//     if (tipo === "planilla_stock") {
//       tipo = "planillaStock";
//     }

//     if (tipo === "aplicadoras") {
//       destination = path.join(ruta, "aplicadoras");
//     } else if (tipo === "asesores") {
//       destination = path.join(ruta, "asesores");
//     } else if (tipo === "comercializadoras") {
//       destination = path.join(ruta, "comercializadoras");
//     } else if (tipo === "planillaStock") {
//       destination = path.join(ruta, "planillaStock");
//     } else if (tipo === "toxicologicaRoja") {
//       destination = path.join(ruta, "toxicologicaRoja");
//     } else if (tipo === "declaracion_CIAZT") {
//       destination = path.join(ruta, "CIAZT");
//     } else if (tipo === "comprobante") {
//       destination = path.join(ruta, "comprobantes");
//     }

//     console.log("destinatio: " + destination);

//     console.log("ruta: " + ruta);

//     if (id_documento) {
//       const consulta = `SELECT
//       link_documento
//       FROM documentos
//       WHERE id_documento = ?`;

//       const [res] = await pool.query(consulta, [id_documento]);

//       if (!res.length) {
//         return cb(new Error("Documento no encontrado"));
//       }

//       const fullPath = res[0].link_documento;

//       console.log("fullpath: " + fullPath);

//       req._filename = path.basename(fullPath);

//       // sacar "CIAZT" del fullPath (/uploads/CIAZT/archivo.pdf)
//       const carpeta = fullPath.replace(/^\/+/, "").split("/")[1];

//       console.log("carpeta: " + carpeta);

//       // unirlo a la ruta base
//       const rutaFinal = path.join(ruta, carpeta);

//       destination = rutaFinal

//       console.log("ruta final: " + rutaFinal);

//       // validar y crear si no existe
//       if (!fs.existsSync(rutaFinal)) {
//         fs.mkdirSync(rutaFinal, { recursive: true });
//       }
//     }

//     if (!destination) {
//       return cb(new Error("Destino no definido"));
//     }

//     console.log("destination: " + destination);
//     cb(null, destination);
//   },

//   filename: (req, file, cb) => {
//     if (req._filename) {
//       return cb(null, req._filename); // 👈 MISMO nombre → REEMPLAZA
//     }

//     const ext = path.extname(file.originalname); // ".pdf"
//     const nombreBase = path.basename(file.originalname, ext); // nombre sin extensión

//     const hoy = new Date();
//     const dia = String(hoy.getDate()).padStart(2, "0");
//     const mes = String(hoy.getMonth() + 1).padStart(2, "0"); // Enero = 0
//     const anio = hoy.getFullYear();

//     const fecha = `${dia}-${mes}-${anio}`; // "13-11-2025"

//     cb(null, `${nombreBase}_${fecha}${ext}`);
//   },
// });

// const fileFilter = (req, file, cb) => {
//   if (file.mimetype === "application/pdf") {
//     return cb(null, true);
//   }
//   cb(
//     new multer.MulterError("LIMIT_UNEXPECTED_FILE", "Solo PDF permitidos"),
//     false
//   );
// };

// const upload = multer({
//   storage,
//   fileFilter,
//   limits: {
//     fileSize: 10 * 1024 * 1024,
//   },
// });

// module.exports = upload;

const multer = require("multer");
const upload = multer({ dest: "tmp/" }); // carpeta temporal, Multer solo recibe el archivo

module.exports = upload;
