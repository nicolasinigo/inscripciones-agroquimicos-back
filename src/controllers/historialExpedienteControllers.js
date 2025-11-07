const pool = require("../config/db");

const traerExpedientesSinPagos = async (req, res) => {
  try {
    const { id_empresa } = req.params;

    const consultaExpediente = `SELECT 
    e.numero_expediente AS numero,
    e.codigo_expediente AS codigo,
    e.letra,
    e.anio
    FROM expedientes e
    WHERE e.id_empresa = ?
    AND NOT EXISTS (
      SELECT 1
      FROM pagos_expedientes pe
      WHERE pe.id_expediente = e.id_expediente
    );`;

    const [respuestaExpediente] = await pool.query(consultaExpediente, [
      id_empresa,
    ]);

    if (respuestaExpediente.length === 0) {
      return res.status(404).json({
        message: "No se encontraron expedientes asociados a esta empresa",
      });
    }

    return res.status(200).json(respuestaExpediente[0]);
  } catch (error) {
    console.log("Error: " + error);
    return res.status(500).json({
      message:
        "Ocurrio un error al traer los expedientes sin pagos, intentelo nuevamente mas tarde",
    });
  }
};

const traerExpedientesImpagos = async (req, res) => {
  try {
    const { id_empresa } = req.params;

    const consulta = `SELECT
              e.id_expediente,
              pe.id_pago_expediente,
              pe.monto_pago_expediente AS monto,
              pe.fecha_creacion_pago_expediente AS fecha_emision,
              pe.fecha_vencimiento_expediente AS fecha_vencimiento,
              pe.estado_de_pago_expediente AS estado
          FROM expedientes e
          JOIN pagos_expedientes pe ON e.id_expediente = pe.id_expediente
          WHERE e.id_empresa=? and pe.estado_de_pago_expediente=?`;

    const [respuesta] = await pool.query(consulta, [id_empresa, "impago"]);

    if (respuesta.length === 0) {
      return res.status(404).json({
        message: "No se encontraron expedientes impagos para esta empresa",
      });
    }

    return res.status(200).json(respuesta[0]);
  } catch (error) {
    console.log("Error: " + error);
    return res.status(500).json({
      message:
        "Error al traer los expedientes impagos intentelo nuevamente mas tarde",
    });
  }
};

const traerExpedientesPagados = async (req, res) => {
  try {
    const { id_empresa } = req.params;

    const consulta = `SELECT
              e.id_expediente,
              pe.id_pago_expediente,
              pe.monto_pago_expediente AS monto,
              pe. estado_de_pago_expediente AS estado,
              pe. fecha_creacion_pago_expediente AS fecha_emision,
              pe.fecha_vencimiento_expediente AS fecha_vencimiento 
          FROM expedientes e
          JOIN pagos_expedientes pe ON e.id_expediente = pe.id_expediente
          WHERE e.id_empresa=? AND (pe.estado_de_pago_expediente = ? OR pe.estado_de_pago_expediente = ?)
          ORDER BY pe.estado_de_pago_expediente = "aprobado" DESC`;

    const [respuesta] = await pool.query(consulta, [
      id_empresa,
      "en revision",
      "aprobado",
    ]);

    if (respuesta.length === 0) {
      return res.status(404).json({
        message:
          "No se encontraron expedientes pagados o en revision para esta empresa",
      });
    }

    return res.status(200).json(respuesta[0]);
  } catch (error) {
    console.log("Erro: " + error);
    return res.status(500).json({
      message:
        "Error al traer los expedientes pagados o en revision intentelo nuevamente mas tarde",
    });
  }
};

const traerExpedientesRechazados = async (req, res) => {
  try {
    const {id_empresa} = req.params

    const consulta = `SELECT 
    e.id_expediente,
    pe.id_pago_expediente,
    pe.monto_pago_expediente AS monto,
    pe.fecha_creacion_pago_expediente AS fecha_emision,
    pe.fecha_vencimiento_pago_expediente AS fecha_vencimiento,
    pe.comentario_pago_expediente AS asunto
    FROM expedientes e
    JOIN pagos_expedientes pe ON e.id_expediente = pe.id_expediente
    WHERE e.id_empresa = ? AND pe.estado_de_pago_expediente = ?`
    
    const [respuesta] = await pool.query(consulta,[id_empresa,"rechazado"])

    if(respuesta.length === 0) {
        return res.status(500).json({message: "No se encontraron expedientes rechazados para esta empresa"})
    }

    return res.status(200).json(respuesta[0])

  } catch (error) {
    console.log("Error: " + error);
    return res
      .status(500)
      .json({
        message:
          "Error al intentar traer los expedientes rechazados intentalo de nuevo mas tarde",
      });
  }
};

module.exports = {
  traerExpedientesSinPagos,
  traerExpedientesImpagos,
  traerExpedientesPagados,
  traerExpedientesRechazados
};
