const pool = require("../../config/db");
const { paginacion } = require("../../utils/paginacion/paginacion");

//Funcion para traer todos los expedientes con pagos impagos
const get_expedientes_impagos = async (req, res) => {
  let { pagina, anio, mes, nombre } = req.body;

  if (!anio) {
    anio = new Date().getFullYear();
  }

  let offset = (pagina - 1) * 10;

  try {
    let consultaPaginas = `SELECT CEIL(COUNT(*) / 10) as total_paginas 
  FROM (
  SELECT 1
  FROM expedientes e
  JOIN empresas emp ON e.id_empresa = emp.id_empresa

  JOIN pagos_expedientes pe 
    ON pe.id_expediente = e.id_expediente
    AND pe.estado_de_pago_expediente NOT IN ("inicio", "notificación")

  WHERE EXISTS (
    SELECT 1
    FROM pagos_expedientes pe2
    WHERE pe2.id_expediente = e.id_expediente
      AND pe2.estado_de_pago_expediente = "impago"
  )

  AND e.fecha_creacion_expediente >= STR_TO_DATE(CONCAT(?, '-03-01'), '%Y-%m-%d')
  AND e.fecha_creacion_expediente <  STR_TO_DATE(CONCAT(? + 1, '-03-01'), '%Y-%m-%d')`;

    let consulta = `SELECT 
  e.id_expediente,
  e.id_empresa,
  e.numero_expediente,
  emp.nombre_empresa,
  e.fecha_creacion_expediente,
  e.estado_notificacion,
  e.notificar,

  JSON_ARRAYAGG(
    JSON_OBJECT(
      'id_pago_expediente', pe.id_pago_expediente,
      'monto', pe.monto_pago_expediente,
      'estado', pe.estado_de_pago_expediente,
      'link', pe.link_comprobante_expediente,
      'fecha_creacion', pe.fecha_creacion_pago_expediente
    )
  ) AS pagos

FROM expedientes e
JOIN empresas emp ON e.id_empresa = emp.id_empresa

-- 👇 SOLO pagos reales en el JSON
JOIN pagos_expedientes pe 
  ON pe.id_expediente = e.id_expediente
  AND pe.estado_de_pago_expediente NOT IN ("inicio", "notificación")

-- 👇 condición para traer el expediente
WHERE EXISTS (
  SELECT 1
  FROM pagos_expedientes pe2
  WHERE pe2.id_expediente = e.id_expediente
    AND pe2.estado_de_pago_expediente = "impago"
)

AND e.fecha_creacion_expediente >= STR_TO_DATE(CONCAT(?, '-03-01'), '%Y-%m-%d')
AND e.fecha_creacion_expediente <  STR_TO_DATE(CONCAT(? + 1, '-03-01'), '%Y-%m-%d')`;

    const datos = [anio, anio];

    const datos2 = [anio, anio];

    if (mes) {
      consulta = consulta + ` AND MONTH(e.fecha_Creacion_expediente) = ?`;
      consultaPaginas =
        consultaPaginas + ` AND MONTH(e.fecha_Creacion_expediente) = ?`;
      datos.push(mes);
      datos2.push(mes);
    }

    if (nombre) {
      consulta = consulta + ` AND emp.nombre_empresa LIKE ?`;
      consultaPaginas = consultaPaginas + ` AND emp.nombre_empresa LIKE ?`;
      datos.push(`%${nombre}%`);
      datos2.push(`%${nombre}%`);
    }

    consulta =
      consulta +
      ` GROUP BY e.id_expediente
        ORDER BY e.id_expediente DESC
        LIMIT 10 OFFSET ?`;

    consultaPaginas =
      consultaPaginas +
      ` GROUP BY e.id_expediente
    ) AS expedientes`;

    datos.push(offset || 0);

    const [rows] = await pool.query(consulta, datos);

    const [rows2] = await pool.query(consultaPaginas, datos2);

    const total_paginas = rows2[0].total_paginas;

    const { anterior, posterior } = paginacion(offset, total_paginas);

    let data = {
      expedientes: rows,
      anterior,
      posterior,
    };

    return res.status(200).json(data);
  } catch (error) {
    console.log(
      "Error al traer los expedientes impagos en administracion: " + error
    );
    return res
      .status(500)
      .json({ message: "Error al traer los expedientes impagos" });
  }
};

//Funcion para traer todos los expedientes con pagos en revision
const get_expedientes_en_revision = async (req, res) => {
  let { pagina, anio, mes } = req.body;

  if (!anio) {
    anio = new Date().getFullYear();
  }

  let offset = (pagina - 1) * 10;

  try {
    let consultaPaginas = `SELECT CEIL(COUNT(*) / 10) as total_paginas 
  FROM (
  SELECT 1
  FROM expedientes e
  JOIN empresas emp ON e.id_empresa = emp.id_empresa

  JOIN pagos_expedientes pe 
    ON pe.id_expediente = e.id_expediente
    AND pe.estado_de_pago_expediente NOT IN ("inicio", "notificación")

  WHERE EXISTS (
    SELECT 1
    FROM pagos_expedientes pe2
    WHERE pe2.id_expediente = e.id_expediente
      AND pe2.estado_de_pago_expediente = "en revision"
  )

  AND e.fecha_creacion_expediente >= STR_TO_DATE(CONCAT(?, '-03-01'), '%Y-%m-%d')
  AND e.fecha_creacion_expediente <  STR_TO_DATE(CONCAT(? + 1, '-03-01'), '%Y-%m-%d')`;

    let consulta = `SELECT 
  e.id_expediente,
  e.id_empresa,
  e.numero_expediente,
  emp.nombre_empresa,
  e.fecha_creacion_expediente,
  e.estado_notificacion,
  e.notificar,

  JSON_ARRAYAGG(
    JSON_OBJECT(
      'id_pago_expediente', pe.id_pago_expediente,
      'monto', pe.monto_pago_expediente,
      'estado', pe.estado_de_pago_expediente,
      'link', pe.link_comprobante_expediente,
      'fecha_creacion', pe.fecha_creacion_pago_expediente
    )
  ) AS pagos

FROM expedientes e
JOIN empresas emp ON e.id_empresa = emp.id_empresa

-- 👇 SOLO pagos reales en el JSON
JOIN pagos_expedientes pe 
  ON pe.id_expediente = e.id_expediente
  AND pe.estado_de_pago_expediente NOT IN ("inicio", "notificación")

-- 👇 condición para traer el expediente
WHERE EXISTS (
  SELECT 1
  FROM pagos_expedientes pe2
  WHERE pe2.id_expediente = e.id_expediente
    AND pe2.estado_de_pago_expediente = "en revision"
)

AND e.fecha_creacion_expediente >= STR_TO_DATE(CONCAT(?, '-03-01'), '%Y-%m-%d')
AND e.fecha_creacion_expediente <  STR_TO_DATE(CONCAT(? + 1, '-03-01'), '%Y-%m-%d')`;

    const datos = [anio, anio];

    const datos2 = [anio, anio];

    if (mes) {
      consulta = consulta + ` AND MONTH(e.fecha_Creacion_expediente) = ?`;
      consultaPaginas =
        consultaPaginas + ` AND MONTH(e.fecha_Creacion_expediente) = ?`;
      datos.push(mes);
      datos2.push(mes);
    }

    consulta =
      consulta +
      ` GROUP BY e.id_expediente
        ORDER BY e.id_expediente DESC
        LIMIT 10 OFFSET ?`;

    consultaPaginas =
      consultaPaginas +
      ` GROUP BY e.id_expediente
    ) AS expedientes`;

    datos.push(offset || 0);

    const [rows] = await pool.query(consulta, datos);

    const [rows2] = await pool.query(consultaPaginas, datos2);

    const total_paginas = rows2[0].total_paginas;

    const { anterior, posterior } = paginacion(offset, total_paginas);

    let data = {
      expedientes: rows,
      anterior,
      posterior,
    };

    return res.status(200).json(data);
  } catch (error) {
    console.log(
      "Error al traer los expedientes en revision en administracion: " + error
    );
    return res
      .status(500)
      .json({ message: "Error al traer los expedientes en revision" });
  }
};

//Funcion para traer todos los expedientes con pagos rechazados
const get_expedientes_rechazados = async (req, res) => {
  let { pagina, anio, mes } = req.body;

  if (!anio) {
    anio = new Date().getFullYear();
  }

  let offset = (pagina - 1) * 10;

  try {
    let consultaPaginas = `SELECT CEIL(COUNT(*) / 10) as total_paginas 
  FROM (
  SELECT 1
  FROM expedientes e
  JOIN empresas emp ON e.id_empresa = emp.id_empresa

  JOIN pagos_expedientes pe 
    ON pe.id_expediente = e.id_expediente
    AND pe.estado_de_pago_expediente NOT IN ("inicio", "notificación")

  WHERE EXISTS (
    SELECT 1
    FROM pagos_expedientes pe2
    WHERE pe2.id_expediente = e.id_expediente
      AND pe2.estado_de_pago_expediente = "rechazado"
  )

  AND e.fecha_creacion_expediente >= STR_TO_DATE(CONCAT(?, '-03-01'), '%Y-%m-%d')
  AND e.fecha_creacion_expediente <  STR_TO_DATE(CONCAT(? + 1, '-03-01'), '%Y-%m-%d')`;

    let consulta = `SELECT 
  e.id_expediente,
  e.id_empresa,
  e.numero_expediente,
  emp.nombre_empresa,
  e.fecha_creacion_expediente,
  e.estado_notificacion,
  e.notificar,

  JSON_ARRAYAGG(
    JSON_OBJECT(
      'id_pago_expediente', pe.id_pago_expediente,
      'monto', pe.monto_pago_expediente,
      'estado', pe.estado_de_pago_expediente,
      'link', pe.link_comprobante_expediente,
      'fecha_creacion', pe.fecha_creacion_pago_expediente
    )
  ) AS pagos

FROM expedientes e
JOIN empresas emp ON e.id_empresa = emp.id_empresa

-- 👇 SOLO pagos reales en el JSON
JOIN pagos_expedientes pe 
  ON pe.id_expediente = e.id_expediente
  AND pe.estado_de_pago_expediente NOT IN ("inicio", "notificación")

-- 👇 condición para traer el expediente
WHERE EXISTS (
  SELECT 1
  FROM pagos_expedientes pe2
  WHERE pe2.id_expediente = e.id_expediente
    AND pe2.estado_de_pago_expediente = "rechazado"
)

AND e.fecha_creacion_expediente >= STR_TO_DATE(CONCAT(?, '-03-01'), '%Y-%m-%d')
AND e.fecha_creacion_expediente <  STR_TO_DATE(CONCAT(? + 1, '-03-01'), '%Y-%m-%d')`;

    const datos = [anio, anio];

    const datos2 = [anio, anio];

    if (mes) {
      consulta = consulta + ` AND MONTH(e.fecha_Creacion_expediente) = ?`;
      consultaPaginas =
        consultaPaginas + ` AND MONTH(e.fecha_Creacion_expediente) = ?`;
      datos.push(mes);
      datos2.push(mes);
    }

    consulta =
      consulta +
      ` GROUP BY e.id_expediente
        ORDER BY e.id_expediente DESC
        LIMIT 10 OFFSET ?`;

    consultaPaginas =
      consultaPaginas +
      ` GROUP BY e.id_expediente
    ) AS expedientes`;

    datos.push(offset || 0);

    const [rows] = await pool.query(consulta, datos);

    const [rows2] = await pool.query(consultaPaginas, datos2);

    const total_paginas = rows2[0].total_paginas;

    const { anterior, posterior } = paginacion(offset, total_paginas);

    let data = {
      expedientes: rows,
      anterior,
      posterior,
    };

    return res.status(200).json(data);
  } catch (error) {
    console.log(
      "Error al traer los expedientes rechazados en administracion: " + error
    );
    return res
      .status(500)
      .json({ message: "Error al traer los expedientes rechazados" });
  }
};

//Funcion para traer todos los expedientes con pagos aprobados
const get_expedientes_aprobados = async (req, res) => {
  let { pagina, anio, mes } = req.body;

  if (!anio) {
    anio = new Date().getFullYear();
  }

  let offset = (pagina - 1) * 10;

  try {
    let consultaPaginas = `SELECT CEIL(COUNT(*) / 10) as total_paginas 
  FROM (
  SELECT 1
  FROM expedientes e
  JOIN empresas emp ON e.id_empresa = emp.id_empresa

  JOIN pagos_expedientes pe 
    ON pe.id_expediente = e.id_expediente
    AND pe.estado_de_pago_expediente NOT IN ("inicio", "notificación")

  WHERE EXISTS (
    SELECT 1
    FROM pagos_expedientes pe2
    WHERE pe2.id_expediente = e.id_expediente
      AND pe2.estado_de_pago_expediente = "aprobado"
  )

  AND e.fecha_creacion_expediente >= STR_TO_DATE(CONCAT(?, '-03-01'), '%Y-%m-%d')
  AND e.fecha_creacion_expediente <  STR_TO_DATE(CONCAT(? + 1, '-03-01'), '%Y-%m-%d')`;

    let consulta = `SELECT 
  e.id_expediente,
  e.id_empresa,
  e.numero_expediente,
  emp.nombre_empresa,
  e.fecha_creacion_expediente,
  e.estado_notificacion,
  e.notificar,

  JSON_ARRAYAGG(
    JSON_OBJECT(
      'id_pago_expediente', pe.id_pago_expediente,
      'monto', pe.monto_pago_expediente,
      'estado', pe.estado_de_pago_expediente,
      'link', pe.link_comprobante_expediente,
      'fecha_creacion', pe.fecha_creacion_pago_expediente
    )
  ) AS pagos

FROM expedientes e
JOIN empresas emp ON e.id_empresa = emp.id_empresa

-- 👇 SOLO pagos reales en el JSON
JOIN pagos_expedientes pe 
  ON pe.id_expediente = e.id_expediente
  AND pe.estado_de_pago_expediente NOT IN ("inicio", "notificación")

-- 👇 condición para traer el expediente
WHERE EXISTS (
  SELECT 1
  FROM pagos_expedientes pe2
  WHERE pe2.id_expediente = e.id_expediente
    AND pe2.estado_de_pago_expediente = "aprobado"
)

AND e.fecha_creacion_expediente >= STR_TO_DATE(CONCAT(?, '-03-01'), '%Y-%m-%d')
AND e.fecha_creacion_expediente <  STR_TO_DATE(CONCAT(? + 1, '-03-01'), '%Y-%m-%d')`;

    const datos = [anio, anio];

    const datos2 = [anio, anio];

    if (mes) {
      consulta = consulta + ` AND MONTH(e.fecha_Creacion_expediente) = ?`;
      consultaPaginas =
        consultaPaginas + ` AND MONTH(e.fecha_Creacion_expediente) = ?`;
      datos.push(mes);
      datos2.push(mes);
    }

    consulta =
      consulta +
      ` GROUP BY e.id_expediente
        ORDER BY e.id_expediente DESC
        LIMIT 10 OFFSET ?`;

    consultaPaginas =
      consultaPaginas +
      ` GROUP BY e.id_expediente
    ) AS expedientes`;

    datos.push(offset || 0);

    const [rows] = await pool.query(consulta, datos);

    const [rows2] = await pool.query(consultaPaginas, datos2);

    const total_paginas = rows2[0].total_paginas;

    const { anterior, posterior } = paginacion(offset, total_paginas);

    let data = {
      expedientes: rows,
      anterior,
      posterior,
    };

    return res.status(200).json(data);
  } catch (error) {
    console.log(
      "Error al traer los expedientes aprobados en administracion: " + error
    );
    return res
      .status(500)
      .json({ message: "Error al traer los expedientes aprobados" });
  }
};

module.exports = {
  get_expedientes_impagos,
  get_expedientes_aprobados,
  get_expedientes_en_revision,
  get_expedientes_rechazados,
};
