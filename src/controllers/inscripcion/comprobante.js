const pool = require("../../config/db");

const cargarComprobante = async (req, res) => {
  const { id_usuario } = req.params;

  const id_documento_header = req.headers["x-id_documento"];
  const id_pago = req.headers["x-id_pago"];

  let tipo_tramite = "inscripcion";

  if (id_pago === "" || id_pago === undefined || id_pago === null) {
    return res.status(400).json({ message: "No se envio el id pago" });
  }

  let connection;

  try {
    if (!req.file) {
      throw Object.assign(new Error("No se recibió ningún archivo"), {
        status: 400,
      });
    }

    if (!req.documentData?.rutaBucket || !req.documentData?.fileName) {
      throw Object.assign(
        new Error("No se encontraron los datos del archivo subido"),
        { status: 500 }
      );
    }

    const ruta = req.documentData.rutaBucket; // ruta interna en el bucket / carpeta documentos
    const nombre_archivo = req.documentData.fileName; // nombre limpio del archivo

    // Buscar si es empresa
    const consultaEmpresa = `SELECT id_empresa FROM empresas WHERE id_usuario = ? ORDER BY id_empresa DESC LIMIT 1`;
    const [respuestaEmpresa] = await pool.query(consultaEmpresa, [id_usuario]);

    let id_empresa = null;
    let id_asesor = null;

    if (respuestaEmpresa.length > 0) {
      id_empresa = respuestaEmpresa[0].id_empresa;
    }

    // Si no es empresa, buscar si es asesor
    if (!id_empresa) {
      const consultaAsesor = `SELECT id_asesor FROM asesores WHERE id_usuario = ? ORDER BY id_asesor DESC LIMIT 1`;
      const [respuestaAsesor] = await pool.query(consultaAsesor, [id_usuario]);

      if (respuestaAsesor.length > 0) {
        id_asesor = respuestaAsesor[0].id_asesor;
      }
    }

    // Validar que exista al menos una de las dos ids
    if (!id_empresa && !id_asesor) {
      throw Object.assign(
        new Error("No se encontró empresa ni asesor para el usuario"),
        { status: 404 }
      );
    }

    // Determinar tipo_tramite: inscripcion o reinscripcion (según exista algún pago aprobado previo al año actual)
    const year = new Date().getFullYear();
    const id_usuario_pago = id_usuario;

    const consultaPagosPrevios = `
      SELECT EXISTS(
        SELECT 1 
        FROM pagos 
        WHERE id_usuario = ? 
          AND estado_de_pago = 'aprobado'
          AND YEAR(fecha_creacion_pago) < ?
      ) AS existe
    `;

    const [resPagosPrevios] = await pool.query(consultaPagosPrevios, [
      id_usuario_pago,
      year,
    ]);

    if (resPagosPrevios[0].existe) {
      tipo_tramite = "reeinscripcion";
    }

    // === Iniciar transacción ===
    connection = await pool.getConnection();
    await connection.beginTransaction();

    // Buscar autorización existente de este año calendario (por empresa o asesor)
    const consultaAutorizacionAnual = `
      SELECT id_autorizacion
      FROM autorizaciones
      WHERE (
        (? IS NOT NULL AND id_empresa = ?)
        OR (? IS NOT NULL AND id_asesor = ?)
      )
        AND fecha_creacion_autorizacion >= MAKEDATE(YEAR(CURDATE()), 1)
        AND fecha_creacion_autorizacion < MAKEDATE(YEAR(CURDATE()) + 1, 1)
      ORDER BY id_autorizacion DESC
      LIMIT 1
    `;

    const [rowsAutorizacionAnual] = await connection.query(
      consultaAutorizacionAnual,
      [id_empresa, id_empresa, id_asesor, id_asesor]
    );

    let id_autorizacion;

    if (rowsAutorizacionAnual.length > 0) {
      id_autorizacion = rowsAutorizacionAnual[0].id_autorizacion;
    } else {
      const consultaAutorizacion = `
        INSERT INTO autorizaciones (id_empresa, id_asesor, tipo_tramite)
        VALUES (?, ?, ?)
      `;

      const [respuestaAutorizacion] = await connection.query(
        consultaAutorizacion,
        [id_empresa, id_asesor, tipo_tramite]
      );

      if (respuestaAutorizacion.affectedRows === 0) {
        throw Object.assign(new Error("Error al crear la autorizacion"), {
          status: 500,
        });
      }

      id_autorizacion = respuestaAutorizacion.insertId;
    }

    // Buscar si ya existe un documento tipo comprobante_de_pago para esta autorización/pago
    let documentosExistentes = [];

    if (id_documento_header) {
      const [rowsPorId] = await connection.query(
        `SELECT id_documento, nombre_documento, link_documento
         FROM documentos
         WHERE id_documento = ? AND tipo_documento = 'comprobante_de_pago'
         LIMIT 1`,
        [id_documento_header]
      );
      documentosExistentes = rowsPorId;
    }

    if (documentosExistentes.length === 0) {
      const [rowsPorAutorizacionPago] = await connection.query(
        `SELECT id_documento, nombre_documento, link_documento
         FROM documentos
         WHERE id_autorizacion = ?
           AND id_pago = ?
           AND tipo_documento = 'comprobante_de_pago'
         ORDER BY id_documento DESC
         LIMIT 1`,
        [id_autorizacion, id_pago]
      );
      documentosExistentes = rowsPorAutorizacionPago;
    }

    let id_documento_resultado;
    let linksFinales;
    let nombresFinales;

    if (documentosExistentes.length > 0) {
      // Ya existe un comprobante previo (por ejemplo, rechazado por pago incompleto): agregar al mismo registro
      const docActual = documentosExistentes[0];
      id_documento_resultado = docActual.id_documento;

      const linksActuales = docActual.link_documento
        ? String(docActual.link_documento)
          .split("|")
          .map((item) => item.trim())
          .filter(Boolean)
        : [];

      if (!linksActuales.includes(ruta)) {
        linksActuales.push(ruta);
      }
      linksFinales = linksActuales.join("|");

      const nombresActuales = docActual.nombre_documento
        ? String(docActual.nombre_documento)
          .split("|")
          .map((item) => item.trim())
          .filter(Boolean)
        : [];

      if (!nombresActuales.includes(nombre_archivo)) {
        nombresActuales.push(nombre_archivo);
      }
      nombresFinales = nombresActuales.join("|");

      const consultaUpdateDocumento = `
        UPDATE documentos
        SET
          estado_revision_documento = 'en revision',
          nombre_documento = ?,
          link_documento = ?
        WHERE id_documento = ?
      `;

      const [respuestaUpdateDoc] = await connection.query(
        consultaUpdateDocumento,
        [nombresFinales, linksFinales, docActual.id_documento]
      );

      if (respuestaUpdateDoc.affectedRows === 0) {
        throw Object.assign(
          new Error("Error al actualizar el comprobante existente"),
          { status: 400 }
        );
      }
    } else {
      // No existe previo: crear nuevo registro en documentos
      linksFinales = ruta;
      nombresFinales = nombre_archivo;

      const consultaDocumento = `INSERT INTO documentos
        (id_autorizacion, id_pago, tipo_documento, estado_revision_documento, nombre_documento, link_documento)
        VALUES (?,?,?,?,?,?)`;

      const [respuestaDocumento] = await connection.query(consultaDocumento, [
        id_autorizacion,
        id_pago,
        "comprobante_de_pago",
        "en revision",
        nombresFinales,
        linksFinales,
      ]);

      if (respuestaDocumento.affectedRows === 0) {
        throw Object.assign(new Error("Error al crear el documento"), {
          status: 400,
        });
      }

      id_documento_resultado = respuestaDocumento.insertId;
    }

    // === Commit ===
    await connection.commit();

    return res.status(200).json({
      message: "Comprobante de pago cargado y registrado correctamente",
      id_documento: id_documento_resultado,
      link_documento: linksFinales,
      nombre_documento: nombresFinales,
    });
  } catch (err) {
    if (connection) {
      try {
        await connection.rollback();
      } catch (rbErr) {
        console.error("Rollback error:", rbErr);
      }
    }
    const status = err.status || 500;
    console.error("Error cargarComprobantePagoRelacionado:", err);
    return res.status(status).json({ message: err.message });
  } finally {
    if (connection) connection.release();
  }
};

module.exports = cargarComprobante;
