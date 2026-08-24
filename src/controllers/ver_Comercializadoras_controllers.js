const pool = require("../config/db");
const { paginacion } = require("../utils/paginacion/paginacion");

const getAnioYMeses = async (req, res) => {
  const { tipo } = req.body;

  try {
    let consulta = `SELECT 
      anio,
      JSON_ARRAYAGG(mes) AS meses
    FROM (
    SELECT DISTINCT
    YEAR(e.fecha_creacion_empresa) AS anio,
    MONTH(e.fecha_creacion_empresa) AS mes
    FROM empresas e`;

    if (tipo === "inscriptas") {
      consulta =
        consulta +
        ` JOIN pagos p ON e.id_usuario = p.id_usuario
        WHERE p.estado_de_pago = 'aprobado'
        AND e.tipo_empresa = 'comercializadora'
        AND YEAR(e.fecha_creacion_empresa) = YEAR(p.fecha_creacion_pago)
        ) AS t
        GROUP BY anio`;
    } else if (tipo === "no inscriptas") {
      consulta =
        consulta +
        ` LEFT JOIN pagos p 
        ON p.id_usuario = e.id_usuario
        AND YEAR(p.fecha_creacion_pago) = YEAR(e.fecha_creacion_empresa)
        WHERE e.tipo_empresa = 'comercializadora'
        AND (
          p.fecha_creacion_pago IS NULL
          OR p.estado_de_pago IS NULL
          OR p.estado_de_pago != 'aprobado')
        ) AS t
        GROUP BY anio`;
    }

    const [rows] = await pool.query(consulta);

    return res.status(200).json(rows);
  } catch (error) {
    console.log(
      "Error al traer años y meses de empresas comercializadoras: " + error
    );
    return res.status(500).json({
      message: "Error al traer los años y meses intentelo de nuevo mas tarde",
    });
  }
};

//Consulta para traer todas las empresas comercializadoras inscriptas
const getComercializadorasAutorizadasEsteAnio = async (req, res) => {
  let {
    pagina,
    anio,
    //mes,
    nombre
  } = req?.body;

  if (!anio) {
    anio = new Date().getFullYear();
  }

  /*if (!mes) {
    mes = new Date().getMonth();
  }*/

  let offset = (pagina - 1) * 10;

  try {
    let consultaPaginas = `
    WITH empresas_filtradas AS (
    SELECT e.*
    FROM empresas e
    JOIN pagos p ON e.id_usuario = p.id_usuario
    WHERE p.estado_de_pago = 'aprobado'
      AND e.tipo_empresa = 'comercializadora'
      AND YEAR(e.fecha_creacion_empresa) = YEAR(p.fecha_creacion_pago)
      AND e.fecha_creacion_empresa >= CONCAT(?, '-03-01')
      AND e.fecha_creacion_empresa < CONCAT(? + 1, '-03-01')
    )
    SELECT CEIL(COUNT(*) / 10) AS total_paginas
    FROM empresas_filtradas`;

    const datos = [anio, anio];
    const datos2 = [anio, anio];

    let consulta = ` SELECT
    e.id_usuario,
    e.id_empresa,
    e.nombre_empresa AS nombre,
    e.tipo_empresa AS tipo,
    e.subtipo_empresa AS categorias,
    YEAR(e.fecha_creacion_empresa) AS anio_empresa
  FROM empresas e
  JOIN pagos p ON e.id_usuario = p.id_usuario
  WHERE p.estado_de_pago = 'aprobado'
    AND e.tipo_empresa = 'comercializadora'
    AND YEAR(e.fecha_creacion_empresa) = YEAR(p.fecha_creacion_pago)
    AND e.fecha_creacion_empresa >= CONCAT(?, '-03-01')
    AND e.fecha_creacion_empresa < CONCAT(? + 1, '-03-01')`;

    /*if (mes) {
      consulta = consulta + ` AND MONTH(e.fecha_creacion_empresa) = ?`;
      consultaPaginas =
        consultaPaginas + ` AND MONTH(e.fecha_creacion_empresa) = ?`;
      datos.push(mes);
      datos2.push(mes);
    }*/

    if (nombre) {
      consulta = consulta + ` AND e.nombre_empresa LIKE ?`;
      consultaPaginas = consultaPaginas + ` AND e.nombre_empresa LIKE ?`;
      datos.push(`%${nombre}%`);
      datos2.push(`%${nombre}%`);
    }

    /*consultaPaginas =
      consultaPaginas +
      ` )
    SELECT
    CEIL(COUNT(*) / 10) AS total_paginas
    FROM empresas_filtradas`;*/

    consulta = consulta + ` LIMIT 10 OFFSET ?`;

    datos.push(offset || 0);

    const [respuesta] = await pool.query(consulta, datos);
    const [resPaginas] = await pool.query(consultaPaginas, datos2);

    const total_paginas = resPaginas[0].total_paginas;

    const { anterior, posterior } = paginacion(offset, total_paginas);

    let data = {
      empresas: respuesta,
      anterior,
      posterior,
      anio,
      //mes,
    };

    return res.status(200).json(data);
  } catch (error) {
    console.log("Error al traer empresas inscriptas: " + error);
    return res.status(500).json({
      message:
        "Error al traer las empresas comercializadoras inscriptas este año, intentalo de nuevo mas tarde",
    });
  }
};

//Traer empresas comercializadoras no inscriptas
const getComercializadorasAutorizadasaniosanteriores = async (req, res) => {
  let { pagina, anio, mes, nombre } = req?.body;

  if (!anio) {
    anio = new Date().getFullYear();
  }

  if (!mes) {
    mes = new Date().getMonth();
  }

  let offset = (pagina - 1) * 10;

  try {
    let consultaPaginas = `
    WITH empresas_ordenadas AS (
    SELECT 1
    FROM empresas e
    LEFT JOIN pagos p 
    ON p.id_usuario = e.id_usuario
    AND YEAR(p.fecha_creacion_pago) = YEAR(e.fecha_creacion_empresa)  
    WHERE e.tipo_empresa = 'comercializadora'
    AND (
      p.fecha_creacion_pago IS NULL
      OR p.estado_de_pago IS NULL
      OR p.estado_de_pago != 'aprobado')
    AND e.fecha_creacion_empresa >= CONCAT(?, '-03-01')
    AND e.fecha_creacion_empresa < CONCAT(? + 1, '-03-01')`;

    const datos = [anio, anio];
    const datos2 = [anio, anio];

    let consulta = `
    SELECT
    e.id_usuario,
    e.id_empresa,
    e.nombre_empresa AS nombre,
    e.tipo_empresa AS tipo,
    e.subtipo_empresa AS categorias,
    YEAR(e.fecha_creacion_empresa) AS anio_empresa
    FROM empresas e
    LEFT JOIN pagos p 
    ON p.id_usuario = e.id_usuario
    AND YEAR(p.fecha_creacion_pago) = YEAR(e.fecha_creacion_empresa)  
    WHERE e.tipo_empresa = 'comercializadora'
    AND (
      p.fecha_creacion_pago IS NULL
      OR p.estado_de_pago IS NULL
      OR p.estado_de_pago != 'aprobado')
    AND e.fecha_creacion_empresa >= CONCAT(?, '-03-01')
    AND e.fecha_creacion_empresa < CONCAT(? + 1, '-03-01')`;

    if (mes) {
      consulta = consulta + ` AND MONTH(e.fecha_creacion_empresa) = ?`;
      consultaPaginas =
        consultaPaginas + ` AND MONTH(e.fecha_creacion_empresa) = ?`;
      datos.push(mes);
      datos2.push(mes);
    }

    if (nombre) {
      consulta = consulta + ` AND e.nombre_empresa LIKE ?`;
      consultaPaginas = consultaPaginas + ` AND e.nombre_empresa LIKE ?`;
      datos.push(`%${nombre}%`);
      datos2.push(`%${nombre}%`);
    }

    consultaPaginas =
      consultaPaginas +
      ` )
    SELECT
    CEIL(COUNT(*) / 10) AS total_paginas
    FROM empresas_ordenadas`;

    consulta = consulta + ` LIMIT 10 OFFSET ?`;

    datos.push(offset || 0);

    const [respuesta] = await pool.query(consulta, datos);
    const [resPaginas] = await pool.query(consultaPaginas, datos2);

    const total_paginas = resPaginas[0].total_paginas;

    const { anterior, posterior } = paginacion(offset, total_paginas);

    let data = {
      empresas: respuesta,
      anterior,
      posterior,
      anio,
      mes,
    };

    return res.status(200).json(data);
  } catch (error) {
    console.log("Error al traer empresas no inscriptas: " + error);
    return res.status(500).json({
      message:
        "Error al traer todas las empresas comercializadoras no inscriptas este año, intentalo de nuevo mas tarde",
    });
  }
};

module.exports = {
  getAnioYMeses,
  getComercializadorasAutorizadasEsteAnio,
  getComercializadorasAutorizadasaniosanteriores,
};
