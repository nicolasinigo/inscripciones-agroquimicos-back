const pool = require("../config/db");

// Verificacion si el usuario tiene autorizaciones este año
const estadoUsuario = async (req, res) => {
  let tipo_Certificado;
  let id_solicitante;

  const id_usuario = req.params;

  try {
    const consulta = `SELECT estado_pago 
    FROM pagos
    WHERE id_usuario = ?`;

    const [respuesta] = await pool.query(consulta, [id_usuario]);

    if (respuesta.length > 0 && respuesta[0].estado_pago === "aprobado") {
      return res.status(200).json({
        mostrarInscripcion: false,
        estado_usuario: "inscripto"
      });
    }

    const consultaEmpresa = `SELECT id_empresa
    FROM empresas
    WHERE id_usuario = ?`;

    const consultaAsesor = `SELECT id_asesor
    FROM asesores
    WHERE id_usuario = ?`;

    const [respuestaEmpresa] = await pool.query(consultaEmpresa, [id_usuario]);

    const [respuestaAsesor] = await pool.query(consultaAsesor, [id_usuario]);

    if (respuestaEmpresa.length > 0) {
      id_solicitante = respuestaEmpresa[0].id_empresa;
    }

    if (respuestaAsesor.length > 0) {
      id_solicitante = respuestaAsesor[0].id_asesor;
    }

    const consultaCertificado = `SELECT 1 
    FROM autorizaciones
    WHERE id_asesor = ? OR id_empresa = ?`;

    const [respuestaCertificado] = await pool.query(consultaCertificado, [
      id_solicitante,
      id_solicitante,
    ]);

    if (respuestaCertificado.length > 0) {
      tipo_Certificado = "Reinscripcion";
    }
    {
      tipo_Certificado = "Inscripcion";
    }

    return res.status(200).json({
      mostrarInscripcion: true,
      tipo_Certificado: tipo_Certificado,
      estado_usuario: "no inscripto"
    });
  } catch (error) {
    console.error("Error al verificar autorizaciones:", error);
    res.status(500).json({ message: "Error en el servidor" });
  }
};



module.exports = { estadoUsuario };
