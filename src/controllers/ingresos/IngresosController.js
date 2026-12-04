const pool = require("../../config/db");

const getIngresos = async (req, res) => {
  try {
    const { mes, anio } = req.query;

    let consultaMultas = `
      SELECT
        pe.fecha_de_aprobacion AS fecha_ingreso,
        pe.fecha_de_aprobacion AS fecha_creacion_movimiento_empleado,
        em.nombre_empresa AS nombre_empresa,
        'Pago de Multa' AS tipo_ingreso,
        pe.estado_de_pago_expediente AS estado_pago,
        pe.monto_pago_expediente AS monto,
        pe.monto_pago_expediente AS monto_pago_expediente
      FROM pagos_expedientes pe
      JOIN expedientes e ON e.id_expediente = pe.id_expediente
      JOIN empresas em ON em.id_empresa = e.id_empresa
      WHERE pe.estado_de_pago_expediente = 'aprobado'
        AND pe.fecha_de_aprobacion IS NOT NULL
    `;

    let consultaInscripciones = `
      SELECT
        p.fecha_creacion_pago AS fecha_ingreso,
        p.fecha_creacion_pago AS fecha_creacion_movimiento_empleado,
        em.nombre_empresa AS nombre_empresa,
        'Inscripcion Anual' AS tipo_ingreso,
        p.estado_de_pago AS estado_pago,
        p.monto_pago AS monto,
        p.monto_pago AS monto_pago
      FROM pagos p
      JOIN usuarios u ON u.id_usuario = p.id_usuario
      JOIN empresas em ON em.id_usuario = u.id_usuario
      WHERE p.estado_de_pago = 'aprobado'
        AND p.fecha_creacion_pago IS NOT NULL
    `;

    const paramsMultas = [];
    const paramsInscripciones = [];

    if (mes) {
      consultaMultas += ` AND MONTH(pe.fecha_de_aprobacion) = ?`;
      paramsMultas.push(Number(mes));

      consultaInscripciones += ` AND MONTH(p.fecha_creacion_pago) = ?`;
      paramsInscripciones.push(Number(mes));
    }

    if (anio) {
      consultaMultas += ` AND YEAR(pe.fecha_de_aprobacion) = ?`;
      paramsMultas.push(Number(anio));

      consultaInscripciones += ` AND YEAR(p.fecha_creacion_pago) = ?`;
      paramsInscripciones.push(Number(anio));
    }

    const [rows] = await pool.query(consultaMultas, paramsMultas);
    const [rows2] = await pool.query(consultaInscripciones, paramsInscripciones);

    const ingresos = [...rows, ...rows2];

    return res.status(200).json(ingresos);
  } catch (error) {
    console.error("Error al buscar los ingresos:", error);
    return res.status(500).json({ error: "Error al buscar los ingresos" });
  }
};

// traer meses disponibles sin repetirlos
const getMesesDisponibles = async (req, res) => {
  try {
    const [rows] = await pool.query(`
      SELECT DISTINCT mes
      FROM (
        SELECT MONTH(fecha_de_aprobacion) AS mes
        FROM pagos_expedientes
        WHERE estado_de_pago_expediente = 'aprobado'
          AND fecha_de_aprobacion IS NOT NULL

        UNION

        SELECT MONTH(fecha_creacion_pago) AS mes
        FROM pagos
        WHERE estado_de_pago = 'aprobado'
          AND fecha_creacion_pago IS NOT NULL
      ) AS meses_unificados
      WHERE mes IS NOT NULL
      ORDER BY mes ASC
    `);

    return res.status(200).json(rows);
  } catch (error) {
    console.error("Error al buscar los meses disponibles:", error);
    return res.status(500).json({ error: "Error al buscar los meses disponibles" });
  }
};

// traer años disponibles sin repetirlos
const getAñosDisponibles = async (req, res) => {
  try {
    const [rows] = await pool.query(`
      SELECT DISTINCT anio
      FROM (
        SELECT YEAR(fecha_de_aprobacion) AS anio
        FROM pagos_expedientes
        WHERE estado_de_pago_expediente = 'aprobado'
          AND fecha_de_aprobacion IS NOT NULL

        UNION

        SELECT YEAR(fecha_creacion_pago) AS anio
        FROM pagos
        WHERE estado_de_pago = 'aprobado'
          AND fecha_creacion_pago IS NOT NULL
      ) AS anios_unificados
      WHERE anio IS NOT NULL
      ORDER BY anio DESC
    `);

    return res.status(200).json(rows);
  } catch (error) {
    console.error("Error al buscar los años disponibles:", error);
    return res.status(500).json({ error: "Error al buscar los años disponibles" });
  }
};

module.exports = {
  getIngresos,
  getMesesDisponibles,
  getAñosDisponibles,
};
