const pool = require("../../../config/db");

//Traer todos los movimientos ordeados por fecha mas reciente
const getAllMovimientos = async (req, res) => {
  const { fecha_inicio, fecha_fin } = req.body;

  try {
    const consulta = `
SELECT
	me.id_movimiento_empleado,
    ue.nombre_usuario AS empleado,
    me.tipo_entidad,
    me.fecha_creacion_movimiento_empleado,
    me.accion_realizada,
  CASE
    WHEN me.tipo_entidad IN ('documento', 'comprobante') 
        THEN CONCAT(d.nombre_documento, ' - ', e.nombre_empresa)
    WHEN me.tipo_entidad = 'comprobante_multa'
        THEN CONCAT(pe.nombre_comprobante, ' - ', ep.nombre_empresa)
    WHEN me.tipo_entidad = 'multa'
        THEN e.nombre_empresa
    WHEN me.tipo_entidad = 'usuario'
        THEN ua.nombre_usuario
    WHEN me.tipo_entidad = 'curso'
        THEN c.nombre_curso
    WHEN me.tipo_entidad = "pago"
        THEN up.nombre_usuario  
    END AS entidad_afectada 
    FROM movimientos_empleados me
    LEFT JOIN documentos d ON d.id_documento = me.id_entidad AND tipo_entidad = 'documento'
    LEFT JOIN expedientes ex ON ex.id_expediente = me.id_entidad AND tipo_entidad = 'multa'
    LEFT JOIN expedientes exp ON exp.id_expediente = me.id_entidad AND tipo_entidad = "comprobante_multa"
    LEFT JOIN pagos_expedientes pe ON pe.id_pago_expediente = me.id_entidad AND me.tipo_entidad = 'comprobante_multa'
-- 👤 Empleado que realizó el movimiento
	LEFT JOIN usuarios ue 
    ON ue.id_usuario = me.id_empleado
-- 👤 Usuario afectado
	LEFT JOIN usuarios ua 
    ON ua.id_usuario = me.id_entidad 
    AND me.tipo_entidad = 'usuario'
-- Usuario pago
	LEFT JOIN usuarios up
	ON up.id_usuario = me.id_entidad
    AND me.tipo_entidad = "pago"
    LEFT JOIN pagos p ON p.id_usuario = ua.id_usuario
    LEFT JOIN cursos c ON c.id_curso = me.id_entidad AND me.tipo_entidad = 'curso'
    LEFT JOIN autorizaciones a ON d.id_autorizacion = a.id_autorizacion
    LEFT JOIN empresas e ON (a.id_empresa = e.id_empresa OR ex.id_empresa = e.id_empresa)
    LEFT JOIN empresas ep ON ep.id_empresa = exp.id_empresa
    `;

    let params = [];

    if (fecha_inicio && fecha_fin) {
      consulta += `
    WHERE me.fecha_creacion_movimiento_empleado 
    BETWEEN ? AND ?
  `;
      params.push(fecha_inicio, fecha_fin);
    }

    const [rows] = await pool.query(consulta, [params]);

    return res.status(200).json(rows);
  } catch (error) {
    console.log("Error traer todos los movmientos: " + error);
    return res.status(500).json({
      messsage:
        "Error al traer todos los movimientos, intentelo de nuevo mas tarde",
    });
  }
};

//Traer todos los movimientos con tipo documento
const getMovimientosDocumentos = async (req, res) => {
  const { fecha_inicio, fecha_fin } = req.body;

  try {
    const consulta = `SELECT
	me.id_movimiento_empleado,
    ue.nombre_usuario AS empleado,
    me.tipo_entidad,
    me.fecha_creacion_movimiento_empleado,
    me.accion_realizada,
    CONCAT(d.nombre_documento, ' - ', e.nombre_empresa) AS entidad_afectada 
    FROM movimientos_empleados me
    LEFT JOIN documentos d ON d.id_documento = me.id_entidad AND tipo_entidad = 'documento'
-- 👤 Empleado que realizó el movimiento
	LEFT JOIN usuarios ue 
    ON ue.id_usuario = me.id_empleado
    LEFT JOIN autorizaciones a ON d.id_autorizacion = a.id_autorizacion
    LEFT JOIN empresas e ON a.id_empresa = e.id_empresa 
    WHERE tipo_entidad = "documento"
    `;

    let params = [];

    if (fecha_inicio && fecha_fin) {
      consulta += `
    WHERE me.fecha_creacion_movimiento_empleado 
    BETWEEN ? AND ?
  `;
      params.push(fecha_inicio, fecha_fin);
    }

    const [rows] = await pool.query(consulta, [params]);

    return res.status(200).json({ rows });
  } catch (error) {
    console.log("Error al traer los movimientos de tipo documento");
    return res.status(500).json({
      message:
        "Error al traer todos los movimientos de tipo documento, intentelo de nuevo mas tarde",
    });
  }
};

//Traer todos los movimientos con tipo comprobante
const getMovimientosComprobantes = async (req, res) => {
  const { fecha_inicio, fecha_fin } = req.body;

  try {
    const consulta = `SELECT
	me.id_movimiento_empleado,
    ue.nombre_usuario AS empleado,
    me.tipo_entidad,
    me.fecha_creacion_movimiento_empleado,
    me.accion_realizada,
    CONCAT(d.nombre_documento, ' - ', e.nombre_empresa) AS entidad_afectada 
    FROM movimientos_empleados me
    LEFT JOIN documentos d ON d.id_documento = me.id_entidad AND tipo_entidad = 'documento'
-- 👤 Empleado que realizó el movimiento
	LEFT JOIN usuarios ue 
    ON ue.id_usuario = me.id_empleado
    LEFT JOIN autorizaciones a ON d.id_autorizacion = a.id_autorizacion
    LEFT JOIN empresas e ON a.id_empresa = e.id_empresa 
    WHERE tipo_entidad = "comprobante"
    `;

    let params = [];

    if (fecha_inicio && fecha_fin) {
      consulta += `
    WHERE me.fecha_creacion_movimiento_empleado 
    BETWEEN ? AND ?
  `;
      params.push(fecha_inicio, fecha_fin);
    }

    const [rows] = await pool.query(consulta, [params]);

    return res.status(200).json({ rows });
  } catch (error) {
    console.log("Error al traer los movimientos de tipo comprobante");
    return res.status(500).json({
      message:
        "Error al traer todos los movimientos de tipo comprobante, intentelo de nuevo mas tarde",
    });
  }
};

//Traer todos los movimientos con tipo multa
const getMovimientosMultas = async (req, res) => {
  const { fecha_inicio, fecha_fin } = req.body;

  try {
    const consulta = `SELECT
	me.id_movimiento_empleado,
    ue.nombre_usuario AS empleado,
    me.tipo_entidad,
    me.fecha_creacion_movimiento_empleado,
    me.accion_realizada,
    e.nombre_empresa AS entidad_afectada 
    FROM movimientos_empleados me
    LEFT JOIN expedientes ex ON ex.id_expediente = me.id_entidad AND tipo_entidad = 'multa'
-- 👤 Empleado que realizó el movimiento
	LEFT JOIN usuarios ue 
    ON ue.id_usuario = me.id_empleado
    LEFT JOIN empresas e ON ex.id_empresa = e.id_empresa
    WHERE tipo_entidad = "multa";
    `;

    let params = [];

    if (fecha_inicio && fecha_fin) {
      consulta += `
    WHERE me.fecha_creacion_movimiento_empleado 
    BETWEEN ? AND ?
  `;
      params.push(fecha_inicio, fecha_fin);
    }

    const [rows] = await pool.query(consulta, [params]);

    return res.status(200).json({ rows });
  } catch (error) {
    console.log("Error al traer los movimientos de tipo multa");
    return res.status(500).json({
      message:
        "Error al traer todos los movimientos de tipo multa, intentelo de nuevo mas tarde",
    });
  }
};

//Traer todos los movimientos con tipo comprobante_multa
const getMovimientosComprobantesMultas = async (req, res) => {
  const { fecha_inicio, fecha_fin } = req.body;

  try {
    const consulta = `SELECT
	me.id_movimiento_empleado,
    ue.nombre_usuario AS empleado,
    me.tipo_entidad,
    me.fecha_creacion_movimiento_empleado,
    me.accion_realizada,
    e.nombre_empresa AS entidad_afectada 
    FROM movimientos_empleados me
    LEFT JOIN expedientes ex ON ex.id_expediente = me.id_entidad AND tipo_entidad = 'multa'
-- 👤 Empleado que realizó el movimiento
	LEFT JOIN usuarios ue 
    ON ue.id_usuario = me.id_empleado
    LEFT JOIN empresas e ON ex.id_empresa = e.id_empresa
    WHERE tipo_entidad = "multa";
    `;

    let params = [];

    if (fecha_inicio && fecha_fin) {
      consulta += `
    WHERE me.fecha_creacion_movimiento_empleado 
    BETWEEN ? AND ?
  `;
      params.push(fecha_inicio, fecha_fin);
    }

    const [rows] = await pool.query(consulta, [params]);

    return res.status(200).json({ rows });
  } catch (error) {
    console.log("Error al traer los movimientos de tipo comprobante multa");
    return res.status(500).json({
      message:
        "Error al traer todos los movimientos de tipo comprobante multa, intentelo de nuevo mas tarde",
    });
  }
};

//Traer todos los movimientos con tipo usuario
const getMovmientosUsuarios = async (req, res) => {
  const { fecha_inicio, fecha_fin } = req.body;

  try {
    const consulta = `
    SELECT
	me.id_movimiento_empleado,
    ue.nombre_usuario AS empleado,
    me.tipo_entidad,
    me.fecha_creacion_movimiento_empleado,
    me.accion_realizada,
    ua.nombre_usuario AS entidad_afectada 
    FROM movimientos_empleados me
-- 👤 Empleado que realizó el movimiento
	LEFT JOIN usuarios ue 
    ON ue.id_usuario = me.id_empleado
-- 👤 Usuario afectado
	LEFT JOIN usuarios ua 
    ON ua.id_usuario = me.id_entidad 
    AND me.tipo_entidad = 'usuario'
    WHERE tipo_entidad = "usuario";
    `;

    let params = [];

    if (fecha_inicio && fecha_fin) {
      consulta += `
    WHERE me.fecha_creacion_movimiento_empleado 
    BETWEEN ? AND ?
  `;
      params.push(fecha_inicio, fecha_fin);
    }

    const [rows] = await pool.query(consulta, [params]);

    return res.status(200).json({ rows });
  } catch (error) {
    console.log("Error al traer los movimientos de tipo usuario: " + error);
    return res.status(500).json({
      message:
        "Error al traer todos los movimientos de tipo usuario, intentelo de nuevo mas tarde",
    });
  }
};

//Traer todos los movimientos de los cursos
const getMovimientosCursos = async (req, res) => {
  const { fecha_inicio, fecha_fin } = req.body;

  try {
    const consulta = `
   SELECT
	me.id_movimiento_empleado,
    ue.nombre_usuario AS empleado,
    me.tipo_entidad,
    me.fecha_creacion_movimiento_empleado,
    me.accion_realizada,
    c.nombre_curso AS entidad_afectada 
    FROM movimientos_empleados me
-- 👤 Empleado que realizó el movimiento
	LEFT JOIN usuarios ue 
    ON ue.id_usuario = me.id_empleado
    LEFT JOIN cursos c ON c.id_curso = me.id_entidad AND me.tipo_entidad = 'curso'
    WHERE tipo_entidad = "curso";
    `;

    let params = [];

    if (fecha_inicio && fecha_fin) {
      consulta += `
    WHERE me.fecha_creacion_movimiento_empleado 
    BETWEEN ? AND ?
  `;
      params.push(fecha_inicio, fecha_fin);
    }

    const [rows] = await pool.query(consulta, [params]);

    return res.status(200).json({ rows });
  } catch (error) {
    console.log("Error al traer los movimientos de tipo curso: " + error);
    return res.status(500).json({
      message:
        "Error al traer todos los movimientos de tipo curso, intentelo de nuevo mas tarde",
    });
  }
};

//Traer todos los momivientos de tipo pago
const getMovimientoPagos = async (req, res) => {
  const { fecha_inicio, fecha_fin } = req.body;

  try {
    const consulta = `
SELECT
	me.id_movimiento_empleado,
    ue.nombre_usuario AS empleado,
    me.tipo_entidad,
    me.fecha_creacion_movimiento_empleado,
    me.accion_realizada,
    up.nombre_usuario AS entidad_afectada 
    FROM movimientos_empleados me
-- 👤 Empleado que realizó el movimiento
	LEFT JOIN usuarios ue 
    ON ue.id_usuario = me.id_empleado
-- 👤 Usuario afectado
	LEFT JOIN usuarios ua 
    ON ua.id_usuario = me.id_entidad 
    AND me.tipo_entidad = 'usuario' 
-- Usuario pago
	LEFT JOIN usuarios up
	ON up.id_usuario = me.id_entidad
    AND me.tipo_entidad = "pago"
    LEFT JOIN pagos p ON p.id_usuario = ua.id_usuario
    WHERE me.tipo_entidad = "pago";
    `;

    let params = [];

    if (fecha_inicio && fecha_fin) {
      consulta += `
    WHERE me.fecha_creacion_movimiento_empleado 
    BETWEEN ? AND ?
  `;
      params.push(fecha_inicio, fecha_fin);
    }

    const [rows] = await pool.query(consulta, [params]);

    return res.status(200).json({ rows });
  } catch (error) {
    console.log("Error al traer los movimientos de tipo pago: " + error);
    return res.status(500).json({
      message:
        "Error al traer todos los movimientos de tipo pago, intentelo de nuevo mas tarde",
    });
  }
};

module.exports = {
  getAllMovimientos,
  getMovimientosComprobantes,
  getMovimientosDocumentos,
  getMovimientosComprobantesMultas,
  getMovimientosMultas,
  getMovmientosUsuarios,
  getMovimientosCursos,
  getMovimientoPagos,
};
