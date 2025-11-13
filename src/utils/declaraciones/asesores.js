const fs = require("fs");
const path = require("path");
const { PDFDocument, rgb } = require("pdf-lib");
const pool = require("../../config/db");

//Generar declaracion jurada de comercializadoras
const declaracionAsesores = async (req, res) => {
  //Id del asesor
  const { id_asesor } = req.params;

  const consultaAsesor = `SELECT nombre_y_apellido_asesor,
    dni_asesor, telefono_asesor, email_asesor,
    domicilio_asesor, titulo_asesor, numero_matricula_asesor,
    titulo_otorgado_asesor 
    FROM asesores
    WHERE id_asesor = ?`;

  const [respuestaAsesor] = await pool.query(consultaAsesor, [id_asesor]);

  if (respuestaAsesor.length === 0) {
    return res
      .status(500)
      .json({ message: "No posee ningun asesor a su nombre" });
  }

  const {
    nombre_y_apellido_asesor,
    dni_asesor,
    telefono_asesor,
    email_asesor,
    domicilio_asesor,
    titulo_asesor,
    numero_matricula_asesor,
    titulo_otorgado_asesor,
  } = respuestaAsesor[0];

  const consultaEmpresas = `SELECT e.id_empresa, e.nombre_empresa, e.domicilio_real_empresa,
  e.localidad_empresa, e.departamento_empresa, e.provincia_empresa,
  e.cuit_empresa, ae.hora_desde, ae.hora_hasta
  FROM empresas e
  JOIN asesor_empresa ae ON e.id_empresa = ae.id_empresa
  JOIN asesores a ON ae.id_asesor = a.id_asesor
  WHERE a.id_asesor = ?
`;

  const [respuestaEmpresas] = await pool.query(consultaEmpresas, [id_asesor]);

  if (respuestaEmpresas.length === 0) {
    return res
      .status(500)
      .json({ message: "Su asesor no cuenta con empresas" });
  }

  // Defino la ruta en la que esta guardado el pdf de prueba
  const filePath = path.join(
    __dirname,
    "../../documents/DDJJ-asesor-tecnico.pdf"
  );

  // Lo leo para definir que lo estoy usando
  const pdfBytes = fs.readFileSync(filePath);
  //Lo cargo dentro de la libreria que estoy usando
  const pdfDoc = await PDFDocument.load(pdfBytes);
  //Defino que voy a estar usando la pagina 1
  const page = pdfDoc.getPages()[0];
  //✅ Nombre y Apellido: Nombre y apellido del asesor
  page.drawText(nombre_y_apellido_asesor || "", {
    x: 195,
    y: 580,
    size: 14,
    color: rgb(0, 0, 0),
  });

  //✅ DNI: DNI del asesor
  page.drawText(dni_asesor || "", {
    x: 110,
    y: 562,
    size: 14,
    color: rgb(0, 0, 0),
  });

  //✅ Tel: Telefono del asesor
  page.drawText(telefono_asesor || "", {
    x: 262,
    y: 562,
    size: 14,
    color: rgb(0, 0, 0),
  });

  //✅ Email: Email del asesor
  page.drawText(email_asesor || "", {
    x: 395,
    y: 562,
    size: 14,
    color: rgb(0, 0, 0),
  });

  //✅ Domicilio: Domicilio del asesor
  page.drawText(domicilio_asesor || "", {
    x: 144,
    y: 545,
    size: 14,
    color: rgb(0, 0, 0),
  });

  //✅ Titulo: titulo del asesor
  page.drawText(titulo_asesor || "", {
    x: 122,
    y: 528,
    size: 14,
    color: rgb(0, 0, 0),
  });

  //✅ N* Matricula: Numero de matricula del asesor
  page.drawText(numero_matricula_asesor || "", {
    x: 405,
    y: 528,
    size: 14,
    color: rgb(0, 0, 0),
  });

  //✅ Otorgada: Titulo otorgado del asesor
  page.drawText(titulo_otorgado_asesor || "", {
    x: 146,
    y: 511,
    size: 14,
    color: rgb(0, 0, 0),
  });

  for (const [index, empresa] of respuestaEmpresas.entries()) {
    const {
      id_empresa,
      nombre_empresa,
      domicilio_real_empresa,
      localidad_empresa,
      departamento_empresa,
      provincia_empresa,
      cuit_empresa,
      hora_desde,
      hora_hasta,
    } = empresa;

    const consultaDias = `SELECT GROUP_CONCAT(d.dia ORDER BY d.id_dia SEPARATOR ', ') AS dias
          FROM dias d
          JOIN asesor_empresa ae ON ae.id_asesor_empresa = d.id_asesor_empresa
          WHERE ae.id_asesor = ? AND ae.id_empresa = ?;`;

    const [respuestaDias] = await pool.query(consultaDias, [
      id_asesor,
      id_empresa,
    ]);

    if (respuestaDias.length === 0) {
      return res.status(500).json({ message: "Su asesor no cuenta con dias" });
    }

    const dias = respuestaDias[0].dias;

    console.log(empresa);

    const direccion = `${domicilio_real_empresa}-${localidad_empresa}-${departamento_empresa}-${provincia_empresa}`;

    const horaDesdeSinSeg = hora_desde.split(":").slice(0, 2).join(":");
    const horaHastaSinSeg = hora_hasta.split(":").slice(0, 2).join(":");

    const diasHorarios = `${dias} / ${horaDesdeSinSeg}-${horaHastaSinSeg}`;

    //Si se esta recorriendo la primera empresa
    if (index === 0) {
      //✅ Nombre: Nombre de la empresa
      page.drawText(nombre_empresa || "", {
        x: 145,
        y: 442,
        size: 14,
        color: rgb(0, 0, 0),
      });

      //✅ Direccion: Direccion de la empresa
      page.drawText(direccion || "", {
        x: 155,
        y: 425,
        size: 14,
        color: rgb(0, 0, 0),
      });

      //✅ Cuit: Cuit de la empresa
      page.drawText(cuit_empresa || "", {
        x: 125,
        y: 408,
        size: 14,
        color: rgb(0, 0, 0),
      });

      //✅ Dias y Horarios: Dias y horarios del asesor en esa empresa
      page.drawText(diasHorarios || "", {
        x: 190,
        y: 391,
        size: 14,
        color: rgb(0, 0, 0),
      });
    }
    //Si se esta recorriendo la segunda empresa
    if (index === 1) {
      //✅ Nombre: Nombre de la empresa
      page.drawText(nombre_empresa || "", {
        x: 145,
        y: 375,
        size: 14,
        color: rgb(0, 0, 0),
      });

      //✅ Direccion: Direccion de la empresa
      page.drawText(direccion || "", {
        x: 155,
        y: 358,
        size: 14,
        color: rgb(0, 0, 0),
      });

      //✅ Cuit: Cuit de la empresa
      page.drawText(cuit_empresa || "", {
        x: 125,
        y: 340,
        size: 14,
        color: rgb(0, 0, 0),
      });

      //✅ Dias y Horarios: Dias y horarios del asesor en esa empresa
      page.drawText(diasHorarios || "", {
        x: 190,
        y: 324,
        size: 14,
        color: rgb(0, 0, 0),
      });
    } else if (index === 2) {
      //✅ Nombre: Nombre de la empresa
      page.drawText(nombre_empresa || "", {
        x: 145,
        y: 307,
        size: 14,
        color: rgb(0, 0, 0),
      });

      //✅ Direccion: Direccion de la empresa
      page.drawText(direccion || "", {
        x: 155,
        y: 289,
        size: 14,
        color: rgb(0, 0, 0),
      });

      //✅ Cuit: Cuit de la empresa
      page.drawText(cuit_empresa || "", {
        x: 125,
        y: 271,
        size: 14,
        color: rgb(0, 0, 0),
      });

      //✅ Dias y Horarios: Dias y horarios del asesor en esa empresa
      page.drawText(diasHorarios || "", {
        x: 190,
        y: 255,
        size: 14,
        color: rgb(0, 0, 0),
      });
    }
  }

  // Guardar PDF nuevo
  const pdfFinal = await pdfDoc.save();

  // Enviar PDF al cliente para descargar
  res.setHeader("Content-Type", "application/pdf");
  res.setHeader(
    "Content-Disposition",
    `attachment; filename=DDJJ-asesor-tecnico-${nombre_y_apellido_asesor}.pdf`
  );

  // 👇 Esta línea es clave
  res.setHeader("Access-Control-Expose-Headers", "Content-Disposition");

  return res.send(Buffer.from(pdfFinal));
};

module.exports = declaracionAsesores;
