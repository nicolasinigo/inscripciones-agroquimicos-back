const fs = require("fs");
const path = require("path");
const { PDFDocument, rgb } = require("pdf-lib");
const pool = require("../../config/db");

//Generar declaracion jurada de comercializadoras
const declaracionComercializadoras = async (req, res) => {
  //Recibo el id_usuario del usuario que esta solicitando la declaracion
  const { id_usuario } = req.params;

  let tipo_autorizacion = "";

  const consultaEmpresa = `SELECT id_empresa,
  tipo_empresa, subtipo_empresa, nombre_empresa, cuit_empresa,
  domicilio_legal_empresa, domicilio_real_empresa, departamento_empresa,
  provincia_empresa, telefono_empresa, email_empresa, titular_empresa,
  dni_titular, domicilio_titular, departamento_titular, provincia_titular,
  localidad_empresa, departamento_titular, provincia_titular,localidad_titular,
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
    "../../documents/DDJJ-2025-Comercializador.pdf"
  );

  // Lo leo para definir que lo estoy usando
  const pdfBytes = fs.readFileSync(filePath);
  //Lo cargo dentro de la libreria que estoy usando
  const pdfDoc = await PDFDocument.load(pdfBytes);
  //Defino que voy a estar usando la pagina 1
  const page = pdfDoc.getPages()[0];

  // Definir coordenadas X e Y aproximada a su posicion
  //✅ agregar lugar como San miguel de tucuman y la fecha actual
  page.drawText("San Miguel de Tucumán" + " " + new Date().toLocaleDateString(), {
    x: 155,
    y: 657,
    size: 10,
    color: rgb(0, 0, 0),
  });

  //✅ Tipo de tramite: Inscripcion o Reinscripcion
  if (tipo_autorizacion === "inscripcion") {
    //✅ Tipo de tramite: Inscripcion
    page.drawText("X", { x: 250, y: 632, size: 10, color: rgb(0, 0, 0) });
  } else if (tipo_empresa === "reeinscripcion") {
    //✅ Tipo de tramite: Reinscripcion
    page.drawText("X", { x: 360, y: 632, size: 10, color: rgb(0, 0, 0) });
  }

  //✅ Tipo comercializador: Distribuidor, Expendedor, Formulador o Depósito
  if (subtipo_empresa === "distribuidor") {
    //✅ Tipo comercializador: Distribuidor
    page.drawText("X", { x: 255, y: 605, size: 10, color: rgb(0, 0, 0) });
  } else if (subtipo_empresa === "expendedor") {
    //✅ Tipo comercializador: Expendedor
    page.drawText("X", { x: 370, y: 605, size: 10, color: rgb(0, 0, 0) });
  } else if (subtipo_empresa === "formulador") {
    //✅ Tipo comercializador: Formulador
    page.drawText("X", { x: 252, y: 580, size: 10, color: rgb(0, 0, 0) });
  } else if (subtipo_empresa === "deposito") {
    //✅ Tipo comercializador: Depósito
    page.drawText("X", { x: 360, y: 580, size: 10, color: rgb(0, 0, 0) });
  }

  //✅ Empresa: Nombre de la empresa
  page.drawText(nombre_empresa || "", {
    x: 125,
    y: 540,
    size: 10,
    color: rgb(0, 0, 0),
  });

  //✅ CUIT: CUIT de la empresa
  page.drawText(cuit_empresa || "", {
    x: 410,
    y: 540,
    size: 10,
    color: rgb(0, 0, 0),
  });

  //✅ Domicilio legal: Domicilio legal de la empresa
  page.drawText(domicilio_legal_empresa || "", {
    x: 155,
    y: 515,
    size: 10,
    color: rgb(0, 0, 0),
  });

  //✅ Domicilio real: Domicilio real de la empresa
  page.drawText(domicilio_real_empresa || "", {
    x: 378,
    y: 515,
    size: 10,
    color: rgb(0, 0, 0),
  });

  //✅ Localidad: Localidad de la empresa
  page.drawText(localidad_empresa || "", {
    x: 131,
    y: 490,
    size: 10,
    color: rgb(0, 0, 0),
  });

  //✅ Dpto: Departamento de la empresa
  page.drawText(departamento_empresa || "", {
    x: 260,
    y: 490,
    size: 10,
    color: rgb(0, 0, 0),
  });

  //✅ Provincia: Provincia de la empresa
  page.drawText(provincia_empresa || "", {
    x: 423,
    y: 490,
    size: 10,
    color: rgb(0, 0, 0),
  });

  //✅ Telefono: Telefono de la empresa
  page.drawText(telefono_empresa || "", {
    x: 130,
    y: 464,
    size: 10,
    color: rgb(0, 0, 0),
  });

  //✅ Email: Email de la empresa
  page.drawText(email_empresa || "", {
    x: 295,
    y: 464,
    size: 10,
    color: rgb(0, 0, 0),
  });

  //✅ Titular/Apoderado: Titular de la empresa
  page.drawText(titular_empresa || "", {
    x: 173,
    y: 438,
    size: 10,
    color: rgb(0, 0, 0),
  });

  //✅ DNI: DNI del titular de la empresa
  page.drawText(dni_titular || "", {
    x: 413,
    y: 438,
    size: 10,
    color: rgb(0, 0, 0),
  });

  //✅ Domicilio: Domicilio del titular
  page.drawText(domicilio_titular || "", {
    x: 132,
    y: 412,
    size: 10,
    color: rgb(0, 0, 0),
  });

  //✅ Localidad: Localidad del titular
  page.drawText(localidad_titular || "", {
    x: 131,
    y: 386,
    size: 10,
    color: rgb(0, 0, 0),
  });

  //✅ Dpto: Departamento del titular
  page.drawText(departamento_titular || "", {
    x: 261,
    y: 386,
    size: 10,
    color: rgb(0, 0, 0),
  });

  //✅ Provincia: Provincia del titular
  page.drawText(provincia_titular || "", {
    x: 423,
    y: 386,
    size: 10,
    color: rgb(0, 0, 0),
  });

  //✅ Telefono: Telefono del titular
  page.drawText(telefono_titular || "", {
    x: 130,
    y: 362,
    size: 10,
    color: rgb(0, 0, 0),
  });

  //✅ Email: Email del titular
  page.drawText(email_titular || "", {
    x: 297,
    y: 362,
    size: 10,
    color: rgb(0, 0, 0),
  });

  // Asesor Técnico: Nombre y apellido del asesor tecnico
  page.drawText(nombre_y_apellido_asesor || "", {
    x: 157,
    y: 336,
    size: 10,
    color: rgb(0, 0, 0),
  });

  // Matricula: Numero de matricula del asesor
  page.drawText(numero_matricula_asesor || "", {
    x: 396,
    y: 336,
    size: 8,
    color: rgb(0, 0, 0),
  });

  // Domicilio: Domicilio del asesor
  page.drawText(domicilio_asesor || "", {
    x: 132,
    y: 311,
    size: 10,
    color: rgb(0, 0, 0),
  });

  // DNI: DNI del asesor
  page.drawText(dni_asesor || "", {
    x: 414,
    y: 311,
    size: 10,
    color: rgb(0, 0, 0),
  });

  // Teléfono: Telefono del asesor
  page.drawText(telefono_asesor || "", {
    x: 130,
    y: 285,
    size: 10,
    color: rgb(0, 0, 0),
  });

  // Email: Email del asesor
  page.drawText(email_asesor || "", {
    x: 297,
    y: 285,
    size: 10,
    color: rgb(0, 0, 0),
  });

  // Guardar PDF nuevo
  const pdfFinal = await pdfDoc.save();

  // Generar token temporal JWT
  res.setHeader("Content-Type", "application/pdf");
  res.setHeader(
    "Content-Disposition",
    `attachment; filename=DDJJ-2025-Comercializador-${nombre_empresa}.pdf`
  );

  // 👇 Esta línea es clave
  res.setHeader("Access-Control-Expose-Headers", "Content-Disposition");

  return res.send(Buffer.from(pdfFinal));
};

module.exports = declaracionComercializadoras;
