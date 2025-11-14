const fs = require("fs");
const path = require("path");
const { PDFDocument, rgb } = require("pdf-lib");
const pool = require("../../config/db");

//Generar declaracion jurada de aplicadoras
const declaracionAplicadoras = async (req, res) => {
  //Recibo el id_usuario del usuario que esta solicitando la declaracion
  const { id_usuario } = req.params;

  let tipo_autorizacion = "";

  const consultaEmpresa = `SELECT id_empresa, tipo_maquinaria,
  tipo_empresa, subtipo_empresa, nombre_empresa, cuit_empresa,
  domicilio_legal_empresa, domicilio_real_empresa, departamento_empresa,
  provincia_empresa, telefono_empresa, email_empresa, titular_empresa,
  dni_titular, domicilio_titular, departamento_titular, provincia_titular,
  localidad_empresa, localidad_titular, departamento_titular, provincia_titular,
  telefono_titular, email_titular
  FROM empresas WHERE id_usuario = ?`;

  const [respuestaEmpresa] = await pool.query(consultaEmpresa, [id_usuario]);

  if (respuestaEmpresa.length === 0) {
    return res
      .status(500)
      .json({ message: "No posee ninguna empresa a su nombre" });
  }

  const {
    id_empresa,
    tipo_maquinaria,
    tipo_empresa,
    subtipo_empresa,
    nombre_empresa,
    cuit_empresa,
    domicilio_legal_empresa,
    domicilio_real_empresa,
    localidad_empresa,
    departamento_empresa,
    provincia_empresa,
    telefono_empresa,
    email_empresa,
    titular_empresa,
    dni_titular,
    domicilio_titular,
    localidad_titular,
    departamento_titular,
    provincia_titular,
    telefono_titular,
    email_titular,
  } = respuestaEmpresa[0];

  const consultaAutorizaciones = ` SELECT EXISTS(
  SELECT 1 FROM autorizaciones 
  WHERE id_empresa = ?) AS existe;`;

  const [respuestaAutorizaciones] = await pool.query(consultaAutorizaciones, [
    id_empresa,
  ]);

  if (respuestaAutorizaciones[0].existe === 0) {
    tipo_autorizacion = "inscripcion";
  } else {
    tipo_autorizacion = "reinscripcion";
  }

  const consultaAsesores = `
  SELECT nombre_y_apellido_asesor,
         numero_matricula_asesor,
         domicilio_asesor,
         dni_asesor,
         telefono_asesor,
         email_asesor 
  FROM asesores a
  JOIN asesor_empresa ae ON ae.id_asesor = a.id_asesor
  WHERE ae.id_empresa = ?
  LIMIT 1;`;

  const [respuestaAsesores] = await pool.query(consultaAsesores, [id_empresa]);

  if (respuestaAsesores.length === 0) {
    return res
      .status(500)
      .json({ message: "Su empresa no cuenta con asesores" });
  }

  const {
    nombre_y_apellido_asesor,
    numero_matricula_asesor,
    domicilio_asesor,
    dni_asesor,
    telefono_asesor,
    email_asesor,
  } = respuestaAsesores[0];

  // Defino la ruta en la que esta guardado el pdf de prueba
  const filePath = path.join(
    __dirname,
    "../../documents/DDJJ-2025-Aplicadores.pdf"
  );

  // Lo leo para definir que lo estoy usando
  const pdfBytes = fs.readFileSync(filePath);
  //Lo cargo dentro de la libreria que estoy usando
  const pdfDoc = await PDFDocument.load(pdfBytes);
  //Defino que voy a estar usando la pagina 1
  const page = pdfDoc.getPages()[0];

  // Definir coordenadas X e Y aproximada a su posicion
  if (tipo_autorizacion === "inscripcion") {
    //✅ Tipo de tramite: Inscripcion
    page.drawText("X", { x: 241, y: 630, size: 13, color: rgb(0, 0, 0) });
  } else if (tipo_empresa === "reeinscripcion") {
    //✅ Tipo de tramite: Reinscripcion
    page.drawText("X", { x: 352, y: 630, size: 13, color: rgb(0, 0, 0) });
  }

  if (subtipo_empresa === "terrestre") {
    //✅ Tipo aplicador: Tipo de apicador terrestre
    page.drawText("X", { x: 236, y: 604, size: 13, color: rgb(0, 0, 0) });
  } else if (subtipo_empresa === "aereo") {
    //✅ Tipo aplicador: Tipo de aplicador aereo
    page.drawText("X", { x: 328, y: 604, size: 13, color: rgb(0, 0, 0) });
  }

  //✅ Tipo maquinaria: Tipo de maquinaria de la empresa
  page.drawText(tipo_maquinaria || "", {
    x: 147,
    y: 579,
    size: 13,
    color: rgb(0, 0, 0),
  });

  //✅ Empresa: Nombre de la empresa
  page.drawText(nombre_empresa || "", {
    x: 115,
    y: 553,
    size: 13,
    color: rgb(0, 0, 0),
  });

  //✅ CUIT: CUIT  de la empresa
  page.drawText(cuit_empresa || "", {
    x: 398,
    y: 553,
    size: 13,
    color: rgb(0, 0, 0),
  });

  //✅ Domicilio legal: Domicilio legal de la empresa
  page.drawText(domicilio_legal_empresa || "", {
    x: 143,
    y: 528,
    size: 13,
    color: rgb(0, 0, 0),
  });

  //✅ Domicilio real: Domicilio real de la empresa
  page.drawText(domicilio_real_empresa || "", {
    x: 363,
    y: 528,
    size: 13,
    color: rgb(0, 0, 0),
  });

  //✅ Localidad: Localidad de la empresa
  page.drawText(localidad_empresa || "", {
    x: 118,
    y: 503,
    size: 13,
    color: rgb(0, 0, 0),
  });

  //✅ Dpto: Departamento de la empresa
  page.drawText(departamento_empresa || "", {
    x: 243,
    y: 503,
    size: 13,
    color: rgb(0, 0, 0),
  });

  //✅ Provincia: Provincia de la empresa
  page.drawText(provincia_empresa || "", {
    x: 406,
    y: 503,
    size: 13,
    color: rgb(0, 0, 0),
  });

  //✅ Teléfono: Telefono de la empresa
  page.drawText(telefono_empresa || "", {
    x: 116,
    y: 477,
    size: 13,
    color: rgb(0, 0, 0),
  });

  //✅ E-mail: Email de la empresa
  page.drawText(email_empresa || "", {
    x: 283,
    y: 477,
    size: 13,
    color: rgb(0, 0, 0),
  });

  //✅ Titular/Apoderado: Titular de la empresa
  page.drawText(titular_empresa || "", {
    x: 165,
    y: 451,
    size: 13,
    color: rgb(0, 0, 0),
  });

  //✅ DNI: DNI de la empresa
  page.drawText(dni_titular || "", {
    x: 400,
    y: 451,
    size: 13,
    color: rgb(0, 0, 0),
  });

  //✅ Domicilio: Domicilio del titular
  page.drawText(domicilio_titular || "", {
    x: 120,
    y: 426,
    size: 13,
    color: rgb(0, 0, 0),
  });

  //✅ Localidad: localidad del titular
  page.drawText(localidad_titular || "", {
    x: 118,
    y: 400,
    size: 13,
    color: rgb(0, 0, 0),
  });

  //✅ Dpto: Departamento del titular
  page.drawText(departamento_titular || "", {
    x: 249,
    y: 400,
    size: 13,
    color: rgb(0, 0, 0),
  });

  //✅ Provincia: Provincia del titular
  page.drawText(provincia_titular || "", {
    x: 410,
    y: 400,
    size: 13,
    color: rgb(0, 0, 0),
  });

  //✅ Teléfono: Telefono del titular
  page.drawText(telefono_titular || "", {
    x: 117,
    y: 375,
    size: 13,
    color: rgb(0, 0, 0),
  });

  //✅ Email: Email del titular
  page.drawText(email_titular || "", {
    x: 284,
    y: 375,
    size: 13,
    color: rgb(0, 0, 0),
  });

  //✅ Asesor Técnico: Nombre y apellido del asesor tecnico
  page.drawText(nombre_y_apellido_asesor || "", {
    x: 144,
    y: 350,
    size: 13,
    color: rgb(0, 0, 0),
  });

  //✅ Matricula: Numero de matricula
  page.drawText(numero_matricula_asesor || "", {
    x: 381,
    y: 350,
    size: 11,
    color: rgb(0, 0, 0),
  });

  //✅ Domicilio: Domicilio del asesor
  page.drawText(domicilio_asesor || "", {
    x: 119,
    y: 324,
    size: 13,
    color: rgb(0, 0, 0),
  });

  //✅ DNI: DNI del asesor
  page.drawText(dni_asesor || "", {
    x: 401,
    y: 324,
    size: 13,
    color: rgb(0, 0, 0),
  });

  //✅ Teléfono: Telefono del asesor
  page.drawText(telefono_asesor || "", {
    x: 117,
    y: 300,
    size: 13,
    color: rgb(0, 0, 0),
  });

  //✅ Email: Email del asesor
  page.drawText(email_asesor || "", {
    x: 284,
    y: 300,
    size: 13,
    color: rgb(0, 0, 0),
  });

  // Guardar PDF nuevo
  const pdfFinal = await pdfDoc.save();

  // Enviar PDF al cliente para descargar
  res.setHeader("Content-Type", "application/pdf");
  res.setHeader(
    "Content-Disposition",
    `attachment; filename=DDJJ-2025-Aplicador-${nombre_empresa}.pdf`
  );

  // 👇 Esta línea es clave
  res.setHeader("Access-Control-Expose-Headers", "Content-Disposition");

  return res.send(Buffer.from(pdfFinal));
};

module.exports = declaracionAplicadoras;
