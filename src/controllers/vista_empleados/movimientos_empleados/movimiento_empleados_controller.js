const pool = require("../../../config/db");
const { paginacion } = require("../../../utils/paginacion/paginacion");

//Traer todos los movimientos ordeados por fecha mas reciente
const getAllMovimientos = async (req, res) => {
  const { fecha_inicio, fecha_fin, pagina, nombre } = req.body;

  let offset = (pagina - 1) * 10;

  try {
    let consultaPaginas = `
    SELECT CEIL(COUNT(*) / 10) AS total_paginas
FROM (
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
       WHEN me.tipo_entidad = 'pago'
         THEN up.nombre_usuario
     END AS entidad_afectada
   FROM movimientos_empleados me
   LEFT JOIN documentos d 
     ON d.id_documento = me.id_entidad AND me.tipo_entidad = 'documento'
   LEFT JOIN expedientes ex 
     ON ex.id_expediente = me.id_entidad AND me.tipo_entidad = 'multa'
   LEFT JOIN expedientes exp 
     ON exp.id_expediente = me.id_entidad AND me.tipo_entidad = 'comprobante_multa'
   LEFT JOIN pagos_expedientes pe 
     ON pe.id_pago_expediente = me.id_entidad AND me.tipo_entidad = 'comprobante_multa'
   LEFT JOIN usuarios ue 
     ON ue.id_usuario = me.id_empleado
   LEFT JOIN usuarios ua 
     ON ua.id_usuario = me.id_entidad AND me.tipo_entidad = 'usuario'
   LEFT JOIN usuarios up
     ON up.id_usuario = me.id_entidad AND me.tipo_entidad = 'pago'
   LEFT JOIN cursos c 
     ON c.id_curso = me.id_entidad AND me.tipo_entidad = 'curso'
   LEFT JOIN autorizaciones a 
     ON d.id_autorizacion = a.id_autorizacion
   LEFT JOIN empresas e 
     ON (a.id_empresa = e.id_empresa OR ex.id_empresa = e.id_empresa)
   LEFT JOIN empresas ep 
     ON ep.id_empresa = exp.id_empresa
`;

    let consulta = `
SELECT
    me.id_movimiento_empleado,
    ue.nombre_usuario AS empleado,
    me.tipo_entidad,

    DATE_FORMAT(
        CONVERT_TZ(me.fecha_creacion_movimiento_empleado, '+00:00', '-03:00'),
        '%d/%m/%Y %H:%i'
    ) AS fecha_creacion_movimiento,

    me.accion_realizada,

    CASE
        WHEN me.tipo_entidad IN ('documento','comprobante') THEN
            CONCAT(
                d.nombre_documento,
                ' - ',
                COALESCE(e.nombre_empresa, ase.nombre_y_apellido_asesor)
            )

        WHEN me.tipo_entidad = 'comprobante_multa' THEN
            CONCAT(pe.nombre_comprobante, ' - ', ep.nombre_empresa)

        WHEN me.tipo_entidad = 'multa' THEN
            ep.nombre_empresa

        WHEN me.tipo_entidad = 'usuario' THEN
            ua.nombre_usuario

        WHEN me.tipo_entidad = 'curso' THEN
            c.nombre_curso

        WHEN me.tipo_entidad = 'pago' THEN
            up.nombre_usuario
    END AS entidad_afectada,

    CASE
        WHEN me.tipo_entidad IN ('documento','comprobante') THEN
            d.id_documento

        WHEN me.tipo_entidad = 'comprobante_multa' THEN
            pe.id_pago_expediente

        WHEN me.tipo_entidad = 'multa' THEN
            ex.id_expediente

        WHEN me.tipo_entidad = 'usuario' THEN
            ua.id_usuario

        WHEN me.tipo_entidad = 'curso' THEN
            c.id_curso

        WHEN me.tipo_entidad = 'pago' THEN
            p.id_pago
    END AS id_entidad

FROM movimientos_empleados me

-- Documento / Comprobante
LEFT JOIN documentos d
    ON d.id_documento = me.id_entidad
    AND me.tipo_entidad IN ('documento','comprobante')

LEFT JOIN autorizaciones a
    ON a.id_autorizacion = d.id_autorizacion

LEFT JOIN empresas e
    ON (a.id_empresa = e.id_empresa)

LEFT JOIN asesores ase
    ON ase.id_asesor = a.id_asesor

-- Multa
LEFT JOIN expedientes ex
    ON ex.id_expediente = me.id_entidad
    AND me.tipo_entidad = 'multa'

-- Comprobante multa
LEFT JOIN expedientes exp
    ON exp.id_expediente = me.id_entidad
    AND me.tipo_entidad = 'comprobante_multa'

LEFT JOIN pagos_expedientes pe
    ON pe.id_pago_expediente = me.id_entidad
    AND me.tipo_entidad = 'comprobante_multa'

LEFT JOIN empresas ep
    ON ep.id_empresa = COALESCE(exp.id_empresa, ex.id_empresa)

-- Usuario afectado
LEFT JOIN usuarios ua
    ON ua.id_usuario = me.id_entidad
    AND me.tipo_entidad = 'usuario'

-- Curso
LEFT JOIN cursos c
    ON c.id_curso = me.id_entidad
    AND me.tipo_entidad = 'curso'

-- Pago
LEFT JOIN pagos p
    ON p.id_pago = me.id_entidad
    AND me.tipo_entidad = 'pago'

LEFT JOIN usuarios up
    ON up.id_usuario = p.id_usuario
    AND me.tipo_entidad = 'pago'

-- Empleado que hizo el movimiento
LEFT JOIN usuarios ue
    ON ue.id_usuario = me.id_empleado

`;

    let condiciones = [];
    let params = [];

    if (fecha_inicio && fecha_fin) {
      condiciones.push(`
    me.fecha_creacion_movimiento_empleado >= ?
    AND me.fecha_creacion_movimiento_empleado < DATE_ADD(?, INTERVAL 1 DAY)
  `);

      params.push(fecha_inicio, fecha_fin);
    }

    if (nombre) {
      condiciones.push(`ue.nombre_usuario LIKE ?`);
      params.push(`%${nombre}%`);
    }

    if (condiciones.length > 0) {
      const where = " WHERE " + condiciones.join(" AND ");
      consulta += where;
      consultaPaginas += where;
    }

    consultaPaginas += `) AS movimientos`;

    consulta += `
    ORDER BY me.fecha_creacion_movimiento_empleado DESC
    LIMIT 10 OFFSET ?
    `;

    params.push(offset || 0);

    const [rows] = await pool.query(consulta, params);

    const [resPaginas] = await pool.query(consultaPaginas, [
      fecha_inicio,
      fecha_fin,
      nombre,
    ]);

    const total_paginas = resPaginas[0].total_paginas;

    const { anterior, posterior } = paginacion(offset, total_paginas);

    let data = {
      movimientos: rows,
      anterior,
      posterior,
    };

    return res.status(200).json(data);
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
  const { fecha_inicio, fecha_fin, pagina } = req.body;

  let offset = (pagina - 1) * 10;

  try {
    let consultaPaginas = `
    SELECT CEIL(COUNT(*) / 10) AS total_paginas
FROM (
 SELECT
	me.id_movimiento_empleado,
    ue.nombre_usuario AS empleado,
    me.tipo_entidad,
    DATE_FORMAT(
    CONVERT_TZ(me.fecha_creacion_movimiento_empleado, '+00:00', '-03:00'),
    '%d/%m/%Y %H:%i') AS fecha_creacion_movimiento,
    me.accion_realizada,
    CONCAT(d.nombre_documento, ' - ', e.nombre_empresa) AS entidad_afectada 
    FROM movimientos_empleados me
    LEFT JOIN documentos d ON d.id_documento = me.id_entidad AND tipo_entidad = 'documento'
-- 👤 Empleado que realizó el movimiento
	LEFT JOIN usuarios ue 
    ON ue.id_usuario = me.id_empleado
    LEFT JOIN autorizaciones a ON d.id_autorizacion = a.id_autorizacion
    LEFT JOIN empresas e ON a.id_empresa = e.id_empresa 
    WHERE tipo_entidad = "documento"`;

    let consulta = `SELECT
	me.id_movimiento_empleado,
    ue.nombre_usuario AS empleado,
    me.tipo_entidad,
    DATE_FORMAT(
    CONVERT_TZ(me.fecha_creacion_movimiento_empleado, '+00:00', '-03:00'),
    '%d/%m/%Y %H:%i') AS fecha_creacion_movimiento,
    me.accion_realizada,
    CONCAT(d.nombre_documento, ' - ', e.nombre_empresa) AS entidad_afectada ,
    d.id_documento AS id_entidad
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
 WHERE me.fecha_creacion_movimiento_empleado >= ?
AND me.fecha_creacion_movimiento_empleado < DATE_ADD(?, INTERVAL 1 DAY)`;
      consultaPaginas += `
 WHERE me.fecha_creacion_movimiento_empleado >= ?
AND me.fecha_creacion_movimiento_empleado < DATE_ADD(?, INTERVAL 1 DAY)) AS movimientos;`;
      params.push(fecha_inicio, fecha_fin);
    } else {
      consultaPaginas += `) AS movimientos`;
    }

    consulta += `
ORDER BY me.fecha_creacion_movimiento_empleado DESC
LIMIT 10 OFFSET ?
`;

    params.push(offset || 0);

    const [rows] = await pool.query(consulta, params);

    const [resPaginas] = await pool.query(consultaPaginas, [
      fecha_inicio,
      fecha_fin,
    ]);

    const total_paginas = resPaginas[0].total_paginas;

    const { anterior, posterior } = paginacion(offset, total_paginas);

    let data = {
      movimientos: rows,
      anterior,
      posterior,
    };

    return res.status(200).json(data);
  } catch (error) {
    console.log("Error al traer los movimientos de tipo documento: " + error);
    return res.status(500).json({
      message:
        "Error al traer todos los movimientos de tipo documento, intentelo de nuevo mas tarde",
    });
  }
};

//Traer todos los movimientos con tipo comprobante
const getMovimientosComprobantes = async (req, res) => {
  const { fecha_inicio, fecha_fin, pagina } = req.body;

  let offset = (pagina - 1) * 10;

  try {
    let consultaPaginas = `
    SELECT CEIL(COUNT(*) / 10) AS total_paginas
FROM (
SELECT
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
    WHERE tipo_entidad = "comprobante"`;

    let consulta = `SELECT
	me.id_movimiento_empleado,
    ue.nombre_usuario AS empleado,
    me.tipo_entidad,
    DATE_FORMAT(
    CONVERT_TZ(me.fecha_creacion_movimiento_empleado, '+00:00', '-03:00'),
    '%d/%m/%Y %H:%i') AS fecha_creacion_movimiento,
    me.accion_realizada,
      CONCAT(
        d.nombre_documento,
        ' - ',
        COALESCE(e.nombre_empresa, ase.nombre_y_apellido_asesor)
    ) AS entidad_afectada,
    d.id_documento AS id_entidad,
    d.id_autorizacion
    FROM movimientos_empleados me
    LEFT JOIN documentos d ON d.id_documento = me.id_entidad AND tipo_entidad = 'comprobante'
-- 👤 Empleado que realizó el movimiento
	LEFT JOIN usuarios ue 
    ON ue.id_usuario = me.id_empleado
    LEFT JOIN autorizaciones a ON d.id_autorizacion = a.id_autorizacion
    LEFT JOIN empresas e ON a.id_empresa = e.id_empresa
	LEFT JOIN asesores ase ON ase.id_asesor = a.id_asesor
    WHERE tipo_entidad = "comprobante"
    `;

    let params = [];

    if (fecha_inicio && fecha_fin) {
      consulta += `
 WHERE me.fecha_creacion_movimiento_empleado >= ?
AND me.fecha_creacion_movimiento_empleado < DATE_ADD(?, INTERVAL 1 DAY)`;
      consultaPaginas += `
 WHERE me.fecha_creacion_movimiento_empleado >= ?
AND me.fecha_creacion_movimiento_empleado < DATE_ADD(?, INTERVAL 1 DAY)) AS movimientos;`;
      params.push(fecha_inicio, fecha_fin);
    } else {
      consultaPaginas += `) AS movimientos`;
    }

    consulta += `
ORDER BY me.fecha_creacion_movimiento_empleado DESC
LIMIT 10 OFFSET ?
`;

    params.push(offset || 0);

    const [rows] = await pool.query(consulta, params);

    const [resPaginas] = await pool.query(consultaPaginas, [
      fecha_inicio,
      fecha_fin,
    ]);

    const total_paginas = resPaginas[0].total_paginas;

    const { anterior, posterior } = paginacion(offset, total_paginas);

    let data = {
      movimientos: rows,
      anterior,
      posterior,
    };

    return res.status(200).json(data);
  } catch (error) {
    console.log("Error al traer los movimientos de tipo comprobante: " + error);
    return res.status(500).json({
      message:
        "Error al traer todos los movimientos de tipo comprobante, intentelo de nuevo mas tarde",
    });
  }
};

//Traer todos los movimientos con tipo multa
const getMovimientosMultas = async (req, res) => {
  const { fecha_inicio, fecha_fin, pagina } = req.body;

  let offset = (pagina - 1) * 10;

  try {
    let consultaPaginas = `
    SELECT CEIL(COUNT(*) / 10) AS total_paginas
FROM (
SELECT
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
    WHERE tipo_entidad = "multa"`;

    let consulta = `SELECT
	me.id_movimiento_empleado,
    ue.nombre_usuario AS empleado,
    me.tipo_entidad,
    DATE_FORMAT(
    CONVERT_TZ(me.fecha_creacion_movimiento_empleado, '+00:00', '-03:00'),
    '%d/%m/%Y %H:%i') AS fecha_creacion_movimiento,
    me.accion_realizada,
    e.nombre_empresa AS entidad_afectada,
    ex.id_expediente AS id_entidad 
    FROM movimientos_empleados me
    LEFT JOIN expedientes ex ON ex.id_expediente = me.id_entidad AND tipo_entidad = 'multa'
-- 👤 Empleado que realizó el movimiento
	LEFT JOIN usuarios ue 
    ON ue.id_usuario = me.id_empleado
    LEFT JOIN empresas e ON ex.id_empresa = e.id_empresa
    WHERE tipo_entidad = "multa"
    `;

    let params = [];

    if (fecha_inicio && fecha_fin) {
      consulta += `
 WHERE me.fecha_creacion_movimiento_empleado >= ?
AND me.fecha_creacion_movimiento_empleado < DATE_ADD(?, INTERVAL 1 DAY)`;
      consultaPaginas += `
 WHERE me.fecha_creacion_movimiento_empleado >= ?
AND me.fecha_creacion_movimiento_empleado < DATE_ADD(?, INTERVAL 1 DAY)) AS movimientos;`;
      params.push(fecha_inicio, fecha_fin);
    } else {
      consultaPaginas += `) AS movimientos`;
    }

    consulta += `
ORDER BY me.fecha_creacion_movimiento_empleado DESC
LIMIT 10 OFFSET ?
`;

    params.push(offset || 0);

    const [rows] = await pool.query(consulta, params);

    const [resPaginas] = await pool.query(consultaPaginas, [
      fecha_inicio,
      fecha_fin,
    ]);

    const total_paginas = resPaginas[0].total_paginas;

    const { anterior, posterior } = paginacion(offset, total_paginas);

    let data = {
      movimientos: rows,
      anterior,
      posterior,
    };

    return res.status(200).json(data);
  } catch (error) {
    console.log("Error al traer los movimientos de tipo multa: " + error);
    return res.status(500).json({
      message:
        "Error al traer todos los movimientos de tipo multa, intentelo de nuevo mas tarde",
    });
  }
};

//Traer todos los movimientos con tipo comprobante_multa
const getMovimientosComprobantesMultas = async (req, res) => {
  const { fecha_inicio, fecha_fin, pagina } = req.body;

  let offset = (pagina - 1) * 10;

  try {
    let consultaPaginas = `
    SELECT CEIL(COUNT(*) / 10) AS total_paginas
FROM (
SELECT
	me.id_movimiento_empleado,
    ue.nombre_usuario AS empleado,
    me.tipo_entidad,
    DATE_FORMAT(me.fecha_creacion_movimiento_empleado, '%d/%m/%Y %H:%i') AS fecha_creacion_movimiento,
    me.accion_realizada,
    CONCAT(pe.nombre_comprobante, ' - ', ep.nombre_empresa) AS entidad_afectada 
FROM movimientos_empleados me
LEFT JOIN expedientes exp ON exp.id_expediente = me.id_entidad AND me.tipo_entidad = 'comprobante_multa'
LEFT JOIN pagos_expedientes pe ON pe.id_pago_expediente = me.id_entidad AND me.tipo_entidad = 'comprobante_multa'
LEFT JOIN usuarios ue ON ue.id_usuario = me.id_empleado
LEFT JOIN empresas ep ON ep.id_empresa = exp.id_empresa
WHERE tipo_entidad = "comprobante_multa"`;

    let consulta = `SELECT
	me.id_movimiento_empleado,
    ue.nombre_usuario AS empleado,
    me.tipo_entidad,
    DATE_FORMAT(
    CONVERT_TZ(me.fecha_creacion_movimiento_empleado, '+00:00', '-03:00'),
    '%d/%m/%Y %H:%i') AS fecha_creacion_movimiento,
    me.accion_realizada,
    CONCAT(pe.nombre_comprobante, ' - ', ep.nombre_empresa) AS entidad_afectada,
    pe.id_pago_expediente AS id_entidad
FROM movimientos_empleados me
LEFT JOIN expedientes exp ON exp.id_expediente = me.id_entidad AND me.tipo_entidad = 'comprobante_multa'
LEFT JOIN pagos_expedientes pe ON pe.id_pago_expediente = me.id_entidad AND me.tipo_entidad = 'comprobante_multa'
LEFT JOIN usuarios ue ON ue.id_usuario = me.id_empleado
LEFT JOIN empresas ep ON ep.id_empresa = exp.id_empresa
WHERE tipo_entidad = "comprobante_multa"
    `;
    let params = [];

    if (fecha_inicio && fecha_fin) {
      consulta += `
 WHERE me.fecha_creacion_movimiento_empleado >= ?
AND me.fecha_creacion_movimiento_empleado < DATE_ADD(?, INTERVAL 1 DAY)`;
      consultaPaginas += `
 WHERE me.fecha_creacion_movimiento_empleado >= ?
AND me.fecha_creacion_movimiento_empleado < DATE_ADD(?, INTERVAL 1 DAY)) AS movimientos;`;
      params.push(fecha_inicio, fecha_fin);
    } else {
      consultaPaginas += `) AS movimientos`;
    }

    consulta += `
ORDER BY me.fecha_creacion_movimiento_empleado ASC
LIMIT 10 OFFSET ?
`;

    params.push(offset || 0);

    const [rows] = await pool.query(consulta, params);

    const [resPaginas] = await pool.query(consultaPaginas, [
      fecha_inicio,
      fecha_fin,
    ]);

    const total_paginas = resPaginas[0].total_paginas;

    const { anterior, posterior } = paginacion(offset, total_paginas);

    let data = {
      movimientos: rows,
      anterior,
      posterior,
    };

    return res.status(200).json(data);
  } catch (error) {
    console.log(
      "Error al traer los movimientos de tipo comprobante multa: " + error
    );
    return res.status(500).json({
      message:
        "Error al traer todos los movimientos de tipo comprobante multa, intentelo de nuevo mas tarde",
    });
  }
};

//Traer todos los movimientos con tipo usuario
const getMovmientosUsuarios = async (req, res) => {
  const { fecha_inicio, fecha_fin, pagina } = req.body;

  let offset = (pagina - 1) * 10;

  try {
    let consultaPaginas = `
    SELECT CEIL(COUNT(*) / 10) AS total_paginas
FROM (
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
    WHERE tipo_entidad = "usuario"`;

    let consulta = `
    SELECT
	me.id_movimiento_empleado,
    ue.nombre_usuario AS empleado,
    me.tipo_entidad,
    DATE_FORMAT(
    CONVERT_TZ(me.fecha_creacion_movimiento_empleado, '+00:00', '-03:00'),
    '%d/%m/%Y %H:%i') AS fecha_creacion_movimiento,
    me.accion_realizada,
    ua.nombre_usuario AS entidad_afectada,
    ua.id_usuario AS id_entidad 
    FROM movimientos_empleados me
-- 👤 Empleado que realizó el movimiento
	LEFT JOIN usuarios ue 
    ON ue.id_usuario = me.id_empleado
-- 👤 Usuario afectado
	LEFT JOIN usuarios ua 
    ON ua.id_usuario = me.id_entidad 
    AND me.tipo_entidad = 'usuario'
    WHERE tipo_entidad = "usuario"
    `;

    let params = [];

    if (fecha_inicio && fecha_fin) {
      consulta += `
 WHERE me.fecha_creacion_movimiento_empleado >= ?
AND me.fecha_creacion_movimiento_empleado < DATE_ADD(?, INTERVAL 1 DAY)`;
      consultaPaginas += `
 WHERE me.fecha_creacion_movimiento_empleado >= ?
AND me.fecha_creacion_movimiento_empleado < DATE_ADD(?, INTERVAL 1 DAY)) AS movimientos;`;
      params.push(fecha_inicio, fecha_fin);
    } else {
      consultaPaginas += `) AS movimientos`;
    }

    consulta += `
ORDER BY me.fecha_creacion_movimiento_empleado DESC 
LIMIT 10 OFFSET ?
`;

    params.push(offset || 0);

    const [rows] = await pool.query(consulta, params);

    const [resPaginas] = await pool.query(consultaPaginas, [
      fecha_inicio,
      fecha_fin,
    ]);

    const total_paginas = resPaginas[0].total_paginas;

    const { anterior, posterior } = paginacion(offset, total_paginas);

    let data = {
      movimientos: rows,
      anterior,
      posterior,
    };

    return res.status(200).json(data);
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
  const { fecha_inicio, fecha_fin, pagina } = req.body;

  let offset = (pagina - 1) * 10;

  try {
    let consultaPaginas = `
    SELECT CEIL(COUNT(*) / 10) AS total_paginas
FROM (
   SELECT
	me.id_movimiento_empleado,
    ue.nombre_usuario AS empleado,
    me.tipo_entidad,
    DATE_FORMAT(me.fecha_creacion_movimiento_empleado, '%d/%m/%Y %H:%i') AS fecha_creacion_movimiento,
    me.accion_realizada,
    c.nombre_curso AS entidad_afectada 
    FROM movimientos_empleados me
-- 👤 Empleado que realizó el movimiento
	LEFT JOIN usuarios ue 
    ON ue.id_usuario = me.id_empleado
    LEFT JOIN cursos c ON c.id_curso = me.id_entidad AND me.tipo_entidad = 'curso'
    WHERE tipo_entidad = "curso"`;

    let consulta = `
   SELECT
	me.id_movimiento_empleado,
    ue.nombre_usuario AS empleado,
    me.tipo_entidad,
    DATE_FORMAT(
    CONVERT_TZ(me.fecha_creacion_movimiento_empleado, '+00:00', '-03:00'),
    '%d/%m/%Y %H:%i') AS fecha_creacion_movimiento,
    me.accion_realizada,
    c.nombre_curso AS entidad_afectada,
    c.id_curso AS id_entidad 
    FROM movimientos_empleados me
-- 👤 Empleado que realizó el movimiento
	LEFT JOIN usuarios ue 
    ON ue.id_usuario = me.id_empleado
    LEFT JOIN cursos c ON c.id_curso = me.id_entidad AND me.tipo_entidad = 'curso'
    WHERE tipo_entidad = "curso"
    `;

    let params = [];

    if (fecha_inicio && fecha_fin) {
      consulta += `
 WHERE me.fecha_creacion_movimiento_empleado >= ?
AND me.fecha_creacion_movimiento_empleado < DATE_ADD(?, INTERVAL 1 DAY)`;
      consultaPaginas += `
 WHERE me.fecha_creacion_movimiento_empleado >= ?
AND me.fecha_creacion_movimiento_empleado < DATE_ADD(?, INTERVAL 1 DAY)) AS movimientos;`;
      params.push(fecha_inicio, fecha_fin);
    } else {
      consultaPaginas += `) AS movimientos`;
    }

    consulta += `
ORDER BY me.fecha_creacion_movimiento_empleado DESC
LIMIT 10 OFFSET ?
`;

    params.push(offset || 0);

    const [rows] = await pool.query(consulta, params);

    const [resPaginas] = await pool.query(consultaPaginas, [
      fecha_inicio,
      fecha_fin,
    ]);

    const total_paginas = resPaginas[0].total_paginas;

    const { anterior, posterior } = paginacion(offset, total_paginas);

    let data = {
      movimientos: rows,
      anterior,
      posterior,
    };

    return res.status(200).json(data);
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
  const { fecha_inicio, fecha_fin, pagina } = req.body;

  let offset = (pagina - 1) * 10;

  try {
    let consultaPaginas = `
    SELECT CEIL(COUNT(*) / 10) AS total_paginas
FROM (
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
    WHERE me.tipo_entidad = "pago"`;

    let consulta = `
SELECT
	me.id_movimiento_empleado,
    ue.nombre_usuario AS empleado,
    me.tipo_entidad,
    DATE_FORMAT(
    CONVERT_TZ(me.fecha_creacion_movimiento_empleado, '+00:00', '-03:00'),
    '%d/%m/%Y %H:%i') AS fecha_creacion_movimiento,
    me.accion_realizada,
    up.nombre_usuario AS entidad_afectada,
    p.id_pago AS id_entidad
    FROM movimientos_empleados me
-- 👤 Empleado que realizó el movimiento
	LEFT JOIN usuarios ue 
    ON ue.id_usuario = me.id_empleado
-- 👤 Usuario afectado
	LEFT JOIN usuarios ua 
    ON ua.id_usuario = me.id_entidad 
    AND me.tipo_entidad = 'usuario' 
	LEFT JOIN pagos p ON p.id_pago = me.id_entidad
    AND me.tipo_entidad = "pago"
-- Usuario pago
	LEFT JOIN usuarios up
	ON up.id_usuario = p.id_usuario
    AND me.tipo_entidad = "pago"
    WHERE me.tipo_entidad = "pago"
    `;

    let params = [];

    if (fecha_inicio && fecha_fin) {
      consulta += `
 WHERE me.fecha_creacion_movimiento_empleado >= ?
AND me.fecha_creacion_movimiento_empleado < DATE_ADD(?, INTERVAL 1 DAY)`;
      consultaPaginas += `
 WHERE me.fecha_creacion_movimiento_empleado >= ?
AND me.fecha_creacion_movimiento_empleado < DATE_ADD(?, INTERVAL 1 DAY)) AS movimientos;`;
      params.push(fecha_inicio, fecha_fin);
    } else {
      consultaPaginas += `) AS movimientos`;
    }

    consulta += `
ORDER BY me.fecha_creacion_movimiento_empleado DESC
LIMIT 10 OFFSET ?
`;

    params.push(offset || 0);

    const [rows] = await pool.query(consulta, params);

    const [resPaginas] = await pool.query(consultaPaginas, [
      fecha_inicio,
      fecha_fin,
    ]);

    const total_paginas = resPaginas[0].total_paginas;

    const { anterior, posterior } = paginacion(offset, total_paginas);

    let data = {
      movimientos: rows,
      anterior,
      posterior,
    };

    return res.status(200).json(data);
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
