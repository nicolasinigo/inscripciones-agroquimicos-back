const pool = require("../config/db");

const pool = require("../config/bd");

const estadoUsuario = async (req, res) => {
  try {
    const id_usuario = req.params.id_usuario;
    if (!id_usuario) {
      return res
        .status(400)
        .json({ message: "Falta id_usuario en los parámetros" });
    }

    // 1) Último pago del usuario
    const consultaUltimoPago = `
      SELECT estado_de_pago, fecha_creacion_pago
      FROM pagos
      WHERE id_usuario = ?
      ORDER BY fecha_creacion_pago DESC
      LIMIT 1
    `;
    const [pagosRows] = await pool.query(consultaUltimoPago, [id_usuario]);
    const estaInscripto =
      pagosRows.length > 0 && pagosRows[0].estado_de_pago === "aprobado";

    // 2) Buscar si el usuario tiene empresas o es asesor
    const consultaEmpresasUsuario = `SELECT id_empresa FROM empresas WHERE id_usuario = ?`;
    const consultaAsesor = `SELECT id_asesor FROM asesores WHERE id_usuario = ? LIMIT 1`;

    const [empresasRows] = await pool.query(consultaEmpresasUsuario, [
      id_usuario,
    ]);
    const [asesorRows] = await pool.query(consultaAsesor, [id_usuario]);

    // 3) CHEQUEO DE EXPEDIENTES — solo para empresas 
    let mostrarExpedientes = false;
    if (empresasRows.length > 0) {
      // Buscamos expedientes en la empresa del usuario
      const consultaExpedientesEmpresas = `
        SELECT 1
        FROM expedientes e
        JOIN empresas em ON e.id_empresa = em.id_empresa
        WHERE em.id_usuario = ?
        LIMIT 1
      `;
      const [expEmpresaRows] = await pool.query(consultaExpedientesEmpresas, [
        id_usuario,
      ]);
      if (expEmpresaRows.length > 0) mostrarExpedientes = true;
    }

    // Si está inscripto 
    if (estaInscripto) {
      return res.status(200).json({
        mostrarInscripcion: false,
        estado_usuario: "inscripto",
        mostrarExpedientes,
      });
    }

    // 4) Determinar id_solicitante para buscar autorizaciones
    let id_solicitante = null;
    if (empresasRows.length > 0) {
      id_solicitante = empresasRows[0].id_empresa;
    } else if (asesorRows.length > 0) {
      id_solicitante = asesorRows[0].id_asesor;
    }

    // 5) Si no hay solicitante (ni empresa ni asesor) -> INSCRIPCION
    if (!id_solicitante) {
      return res.status(200).json({
        mostrarInscripcion: true,
        tipo_Certificado: "Inscripcion",
        estado_usuario: "no inscripto",
        mostrarExpedientes: false,
      });
    }

    // 6) Buscar autorizaciones con DOCUMENTOS APROBADOS ANTERIORES AL AÑO CORRIENTE
    const consultaDocsAprobadosPrevios = `
      SELECT 1
      FROM autorizaciones a
      JOIN documentos d ON d.id_autorizacion = a.id_autorizacion
      WHERE (a.id_asesor = ? OR a.id_empresa = ?)
        AND d.estado_revision_documento = 'aprobado'
        AND d.fecha_creacion_documento < DATE_FORMAT(CURDATE(), '%Y-01-01')
      LIMIT 1
    `;
    const [certPreviosRows] = await pool.query(consultaDocsAprobadosPrevios, [
      id_solicitante,
      id_solicitante,
    ]);

    const tipo_Certificado =
      certPreviosRows.length > 0 ? "Reinscripcion" : "Inscripcion";

    return res.status(200).json({
      mostrarInscripcion: true,
      tipo_Certificado,
      estado_usuario: "no inscripto",
      mostrarExpedientes,
    });
  } catch (error) {
    console.error("Error al verificar autorizaciones:", error);
    return res.status(500).json({ message: "Error en el servidor" });
  }
};


module.exports = { estadoUsuario };
