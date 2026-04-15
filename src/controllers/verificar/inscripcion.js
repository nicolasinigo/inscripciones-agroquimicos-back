const pool = require("../../config/db");

const estadoInscripcion = async (req, res) => {
  try {
    const { id_usuario } = req.params;

    let mostrar = "";
    let tipo = "";
    let documentos = [];
    let estadoAutorizacion = null; // "reinscripcion" | "inscripcion"
    let pago = null;

    const currentYear = new Date().getFullYear();
    // --- EMPRESA ---
    const [resEmpresa] = await pool.query(
      `SELECT id_empresa,
      YEAR(fecha_creacion_empresa) as anio,
      tipo_empresa
       FROM empresas WHERE id_usuario = ?
      ORDER BY id_empresa DESC LIMIT 1
      `,
      [id_usuario]
    );

    // --- ASESOR ---
    const [resAsesor] = await pool.query(
      `SELECT id_asesor,YEAR(fecha_creacion_asesor) as anio FROM asesores WHERE id_usuario = ?
      ORDER BY id_asesor DESC LIMIT 1
      `,
      [id_usuario]
    );

    if (resEmpresa.length > 0) {
      const { id_empresa, tipo_empresa, anio } = resEmpresa[0];

      if (anio === currentYear) {
        const tTotal = Date.now(); // 🔥 total del bloque

        tipo = `empresa_${tipo_empresa}`;
        mostrar = "asesores";

        // 🔎 medir asesores check
        const tAsesoresCheck = Date.now();
        const [resAsesores] = await pool.query(
          `SELECT 1 FROM asesor_empresa WHERE id_empresa = ? LIMIT 1`,
          [id_empresa]
        );

        if (resAsesores.length > 0) mostrar = "cargar";

        // 🔥 PROMISE.ALL (todo en paralelo)
        const tParalelo = Date.now();

        const [
          [resDocumentos],
          [resAutAnterior],
          [respuestaAsesores],
          [resPago],
        ] = await Promise.all([
          (async () => {
            const t = Date.now();
            const res = await pool.query(
              `SELECT
            d.id_documento, 
            d.tipo_documento,
            d.estado_revision_documento,
            d.comentario_documento,
            d.nombre_documento
          FROM documentos d
          JOIN autorizaciones a ON a.id_autorizacion = d.id_autorizacion
          WHERE a.id_empresa = ?
          AND (
            d.tipo_documento <> 'comprobante_de_pago'
            OR d.id_documento = (
              SELECT MAX(d2.id_documento)
              FROM documentos d2
              JOIN autorizaciones a2 ON a2.id_autorizacion = d2.id_autorizacion
              WHERE a2.id_empresa = ?
              AND d2.tipo_documento = 'comprobante_de_pago'
            )
          )`,
              [id_empresa, id_empresa]
            );
            return res;
          })(),

          (async () => {
            const t = Date.now();
            const res = await pool.query(
              `SELECT 1 FROM autorizaciones 
           WHERE id_empresa = ? 
           AND YEAR(fecha_creacion_autorizacion) < ? 
           LIMIT 1`,
              [id_empresa, currentYear]
            );
            return res;
          })(),

          (async () => {
            const t = Date.now();
            const res = await pool.query(
              `SELECT
            a.id_asesor,
            a.nombre_y_apellido_asesor
          FROM asesores a
          JOIN asesor_empresa ae ON ae.id_asesor = a.id_asesor
          WHERE ae.id_empresa = ?`,
              [id_empresa]
            );
            return res;
          })(),

          (async () => {
            const t = Date.now();
            const res = await pool.query(
              `SELECT 
            p.monto_pago, 
            p.fecha_vencimiento_pago, 
            p.estado_de_pago,
            p.id_pago
          FROM pagos p
          JOIN empresas e ON e.id_usuario = p.id_usuario
          JOIN autorizaciones a ON a.id_empresa = e.id_empresa
          WHERE e.id_empresa = ?
          AND YEAR(p.fecha_creacion_pago) = ?
          ORDER BY fecha_creacion_pago DESC
          LIMIT 1`,
              [id_empresa, anio]
            );
            return res;
          })(),
        ]);

        documentos = resDocumentos;

        if (
          resDocumentos.length > 0 &&
          resDocumentos.every(
            (doc) => doc.estado_revision_documento === "aprobado"
          )
        ) {
          mostrar = "pagar";
        }

        estadoAutorizacion =
          resAutAnterior.length > 0 ? "reinscripcion" : "inscripcion";

        if (resPago.length > 0) {
          pago = resPago[0];
          mostrar = "pagar";
        } else {
          pago = null;
        }

        return res.status(200).json({
          mostrar,
          tipo,
          documentos,
          asesores: respuestaAsesores,
          idSolicitante: id_empresa,
          estadoAutorizacion,
          pago,
        });
      }
    }

    // --- ASESOR ---
    if (resAsesor.length > 0) {
      const { id_asesor, anio } = resAsesor[0];
      if (anio === currentYear) {
        tipo = "asesor";
        mostrar = "cargar";

        // Obtener todos los documentos con tipo y estado
        const [resDocumentos] = await pool.query(
          `SELECT 
          d.id_documento, 
          d.tipo_documento,
          d.estado_revision_documento,
          d.comentario_documento
          FROM documentos d
          JOIN autorizaciones a ON a.id_autorizacion = d.id_autorizacion
          WHERE a.id_asesor = ?`,
          [id_asesor]
        );

        documentos = resDocumentos;

        // Verificar si todos están aprobados
        if (
          resDocumentos.length > 0 &&
          resDocumentos.every(
            (doc) => doc.estado_revision_documento === "aprobado"
          )
        ) {
          mostrar = "pagar";
        }

        // --- Nuevo: comprobar si existe al menos una autorizacion de años anteriores ---
        const [resAutAnterior] = await pool.query(
          `SELECT 1 FROM autorizaciones WHERE id_asesor = ? AND YEAR(fecha_creacion_autorizacion) < ? LIMIT 1`,
          [id_asesor, currentYear]
        );

        estadoAutorizacion =
          resAutAnterior.length > 0 ? "reinscripcion" : "inscripcion";

        // Obtener información del último pago del usuario (si existe)
        const [resPago] = await pool.query(
          `SELECT p.monto_pago, p.fecha_vencimiento_pago, p.estado_de_pago, id_pago
          FROM pagos p
          JOIN asesores a ON a.id_usuario = p.id_usuario
          JOIN autorizaciones au ON au.id_asesor = a.id_asesor
          WHERE a.id_asesor = ?
          ORDER BY fecha_creacion_pago DESC
          LIMIT 1`,
          [id_asesor]
        );

        if (resPago.length > 0) {
          pago = resPago[0];
          // Prioridad: si existe pago, mostramos "pagar"
          mostrar = "pagar";
        } else {
          pago = null;
        }

        return res.status(200).json({
          mostrar,
          tipo,
          documentos,
          idSolicitante: id_asesor,
          estadoAutorizacion,
          pago,
        });
      }

      // --- Ninguno ---
      return res.status(200).json({
        mostrar: "",
        tipo: null,
        documentos: [],
        estadoAutorizacion: null,
        pago: null,
      });
    }
  } catch (error) {
    console.error("estadoInscripcion error:", error);
    return res.status(500).json({ message: "Error interno del servidor" });
  }
};

module.exports = {
  estadoInscripcion,
};
