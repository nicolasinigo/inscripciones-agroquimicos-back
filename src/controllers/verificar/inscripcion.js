const pool = require("../../config/db");

const estadoInscripcion = async (req, res) => {
  try {
    const { id_usuario } = req.params;

    let mostrar = "";
    let tipo = "";
    let documentos = [];

    // Buscar si es empresa o asesor
    const [resEmpresa] = await pool.query(
      `SELECT id_empresa, tipo_empresa FROM empresas WHERE id_usuario = ?`,
      [id_usuario]
    );

    const [resAsesor] = await pool.query(
      `SELECT id_asesor FROM asesores WHERE id_usuario = ?`,
      [id_usuario]
    );

    // --- EMPRESA ---
    if (resEmpresa.length > 0) {
      const { id_empresa, tipo_empresa } = resEmpresa[0];

      tipo = `empresa_${tipo_empresa}`;
      mostrar = "asesores";

      // ¿Tiene asesores asignados?
      const [resAsesores] = await pool.query(
        `SELECT 1 FROM asesor_empresa WHERE id_empresa = ?`,
        [id_empresa]
      );
      if (resAsesores.length > 0) mostrar = "cargar";

      // Obtener todos los documentos con tipo y estado
      const [resDocumentos] = await pool.query(
        `SELECT 
          d.tipo_documento,
          d.estado_revision_documento
        FROM documentos d
        JOIN autorizaciones a ON a.id_autorizacion = d.id_autorizacion
        WHERE a.id_empresa = ?`,
        [id_empresa]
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

      const consultaAsesores = `SELECT
      a.id_asesor,
      a.nombre_y_apellido_asesor
      FROM asesores a
      JOIN asesor_empresa ae ON ae.id_asesor = a.id_asesor
      WHERE ae.id_empresa = ?`;

      const [respuestaAsesores] = await pool.query(consultaAsesores, [
        id_empresa,
      ]);

      return res
        .status(200)
        .json({
          mostrar,
          tipo,
          documentos,
          asesores: respuestaAsesores,
          idSolicitante: id_empresa,
        });
    }

    // --- ASESOR ---
    if (resAsesor.length > 0) {
      tipo = "asesor";
      mostrar = "cargar";

      const { id_asesor } = resAsesor[0];

      // Obtener todos los documentos con tipo y estado
      const [resDocumentos] = await pool.query(
        `SELECT 
          d.tipo_documento,
          d.estado_revision_documento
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

      return res.status(200).json({ mostrar, tipo, documentos, idSolicitante: id_asesor });
    }

    // --- Ninguno ---
    return res.status(200).json({
      mostrar: "",
      tipo: null,
      documentos: [],
    });
  } catch (error) {
    console.error("estadoInscripcion error:", error);
    return res.status(500).json({ error: "Error interno del servidor" });
  }
};

module.exports = {
  estadoInscripcion,
};
