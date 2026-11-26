const pool = require("../../config/db");

const cargarComprobante = async (req, res) => {
  const { id_usuario } = req.params;

  const id_documento = req.headers["x-id_documento"];

  const id_pago = req.headers["x-id_pago"];

  let tipo_tramite = "inscripcion";

  if (id_pago === "" || id_pago === undefined) {
    return res.status(400).json({ message: "No se envio el id pago" });
  }

  let connection;

  try {
    if (!req.file) {
      throw Object.assign(new Error("No se recibió ningún archivo"), {
        status: 400,
      });
    }
    // if (id_documento) {
    //   const consulta = `UPDATE
    //   documentos
    //   SET estado_revision_documento = "en revision"
    //   WHERE id_documento = ? `;

    //   const [rows] = await pool.query(consulta, [id_documento]);

    //   if (rows.affectedRows === 0) {
    //     return res
    //       .status(400)
    //       .json({ message: "Error al actualizar el documento" });
    //   }
    //   {
    //     return res
    //       .status(200)
    //       .json({ message: "Documento actualizado con exito" });
    //   }
    // }
    // {
    const ruta = req.documentData.rutaBucket; // ruta interna en el bucket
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

    // // BUSCAR EL PAGO EXISTENTE MÁS RECIENTE para este usuario
    // const [resPago] = await pool.query(
    //   `SELECT id_pago, monto_pago, fecha_vencimiento_pago, estado_de_pago
    //    FROM pagos
    //    WHERE id_usuario = ?
    //    ORDER BY fecha_creacion_pago DESC
    //    LIMIT 1`,
    //   [id_usuario],
    // );

    // if (resPago.length === 0) {
    //   // Decisión: si no existe pago, no permitimos subir comprobante relacionado a un pago inexistente
    //   throw Object.assign(
    //     new Error("No se encontró ningún pago asociado al usuario"),
    //     { status: 404 },
    //   );
    // }

    // Determinar tipo_tramite: inscripcion o reinscripcion (según exista algún pago aprobado previo al año actual)

    const year = new Date().getFullYear();

    if (id_empresa || id_asesor) {
      const id_usuario_pago = id_usuario; // el pago siempre está ligado al usuario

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
      // }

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
        [id_empresa, id_empresa, id_asesor, id_asesor],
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
          [id_empresa, id_asesor, tipo_tramite],
        );

        if (respuestaAutorizacion.affectedRows === 0) {
          throw Object.assign(new Error("Error al crear la autorizacion"), {
            status: 500,
          });
        }

        id_autorizacion = respuestaAutorizacion.insertId;
      }

      // Insertar documento tipo comprobante_de_pago
      const consultaDocumento = `INSERT INTO documentos
        (id_autorizacion, id_pago, tipo_documento, estado_revision_documento, nombre_documento, link_documento)
        VALUES (?,?,?,?,?,?)`;
      const [respuestaDocumento] = await connection.query(consultaDocumento, [
        id_autorizacion,
        id_pago,
        "comprobante_de_pago",
        "en revision",
        nombre_archivo,
        ruta,
      ]);

      if (respuestaDocumento.affectedRows === 0) {
        throw Object.assign(new Error("Error al crear el documento"), {
          status: 400,
        });
      }

      // === Commit ===
      await connection.commit();

      return res.status(200).json({
        message: "Comprobante de pago cargado y registrado correctamente",
      });
    }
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
