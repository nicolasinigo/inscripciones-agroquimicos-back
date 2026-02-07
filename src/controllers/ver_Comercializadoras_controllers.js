const pool = require("../config/db");
const { paginacion } = require("../utils/paginacion/paginacion");

//Consulta para traer todas las empresas comercializadoras inscriptas
const getComercializadorasAutorizadasEsteAnio = async (req, res) => {
  let { pagina } = req?.body;

  let offset = (pagina - 1) * 10;

  try {
    const consultaPaginas = `
    WITH empresas_ordenadas AS (
  SELECT e.*,
         ROW_NUMBER() OVER (
           PARTITION BY e.id_usuario
           ORDER BY e.fecha_creacion_empresa DESC
         ) AS rn
  FROM empresas e
  WHERE e.tipo_empresa = 'comercializadora'
),
empresas_validas AS (
  SELECT eo.id_empresa
  FROM empresas_ordenadas eo
  JOIN pagos p ON eo.id_usuario = p.id_usuario
  WHERE p.estado_de_pago = 'aprobado'
    AND eo.rn = 1
)
SELECT
  CEIL(COUNT(*) / 10) AS total_paginas
FROM empresas_validas;`;

    const consulta = `WITH empresas_ordenadas AS (
  SELECT e.*,
  ROW_NUMBER() OVER (PARTITION BY e.id_usuario ORDER BY e.fecha_creacion_empresa DESC) AS rn
  FROM empresas e
  WHERE e.tipo_empresa = 'comercializadora')
  SELECT
  eo.id_empresa,
  eo.nombre_empresa AS nombre,
  eo.tipo_empresa AS tipo,
  eo.subtipo_empresa AS categorias
  FROM empresas_ordenadas eo
  JOIN pagos p ON eo.id_usuario = p.id_usuario
  WHERE p.estado_de_pago = 'aprobado'
  AND eo.rn = 1
  ORDER BY eo.nombre_empresa
  LIMIT 10 OFFSET ?
  `;

    const [respuesta] = await pool.query(consulta, [offset || 0]);

    // if (respuesta.length === 0) {
    //   return res
    //     .status(404)
    //     .json({ message: "No se encontraron empresas inscriptas este año" });
    // }

    const [resPaginas] = await pool.query(consultaPaginas);

    const total_paginas = resPaginas[0].total_paginas;

    // if (resPaginas.length === 0) {
    //   return res.status(400).json({ message: "Error al traer las paginas" });
    // }

    // if (offset > total_paginas * 10 || offset === total_paginas * 10) {
    //   return res.status(400).json({ message: "Pagina inexistente" });
    // }

    console.log("offset: " + offset);

    console.log("total_paginas: " + total_paginas);

    const { anterior, posterior } = paginacion(offset, total_paginas);

    let data = {
      empresas: respuesta,
      anterior,
      posterior,
    };

    return res.status(200).json(data);
  } catch (error) {
    console.log("Error empresas inscriptas: " + error);
    return res.status(500).json({
      message:
        "Error al traer las empresas comercializadoras inscriptas este año, intentalo de nuevo mas tarde",
    });
  }
};

//Traer empresas comercializadoras no inscriptas
const getComercializadorasAutorizadasaniosanteriores = async (req, res) => {
  let { pagina } = req.body;

  let offset = (pagina - 1) * 10;

  try {
    const consultaPaginas = `
    WITH empresas_ordenadas AS (
  SELECT e.*,
    ROW_NUMBER() OVER (
      PARTITION BY e.id_usuario
      ORDER BY e.fecha_creacion_empresa DESC, e.id_empresa DESC
    ) AS rn
  FROM empresas e
  WHERE e.tipo_empresa = 'comercializadora'
),
  empresas_invalidas AS (
    SELECT eo.id_empresa
    FROM empresas_ordenadas eo
    JOIN pagos p ON eo.id_usuario = p.id_usuario
    WHERE p.estado_de_pago != 'aprobado'
    AND eo.rn = 1
  ) 
    SELECT
    CEIL(COUNT(*) / 10) AS total_paginas
    FROM empresas_invalidas`;

    const consulta = `WITH empresas_ordenadas AS (
      SELECT
      e.*,
      ROW_NUMBER() OVER (
      PARTITION BY e.id_usuario
      ORDER BY e.fecha_creacion_empresa DESC, e.id_empresa DESC
    ) AS rn
  FROM empresas e
  WHERE e.tipo_empresa = 'comercializadora'
)
SELECT
  eo.id_empresa,
  eo.nombre_empresa AS nombre,
  eo.tipo_empresa AS tipo,
  eo.subtipo_empresa AS categoria
  FROM empresas_ordenadas eo
  LEFT JOIN pagos p ON eo.id_usuario = p.id_usuario
  WHERE p.estado_de_pago IS NULL OR p.estado_de_pago !="aprobado"
  AND eo.rn = 1
  ORDER BY eo.nombre_empresa
  LIMIT 10 OFFSET ?`;

    const [respuesta] = await pool.query(consulta, [offset || 0]);

    // if (respuesta.length === 0) {
    //   return res.status(404).json({
    //     message:
    //       "No se encontraron empresas comercializadoras no inscriptas este año",
    //   });
    // }

    const [resPaginas] = await pool.query(consultaPaginas);

    const total_paginas = resPaginas[0].total_paginas;

    // if (resPaginas.length === 0) {
    //   return res.status(400).json({ message: "Error al traer las paginas" });
    // }

    // if (offset > total_paginas * 10 || offset === total_paginas * 10) {
    //   return res.status(400).json({ message: "Pagina inexistente" });
    // }

    console.log("offset: " + offset);

    console.log("total_paginas: " + total_paginas);

    const { anterior, posterior } = paginacion(offset, total_paginas);

    let data = {
      empresas: respuesta,
      anterior,
      posterior,
    };

    return res.status(200).json(data);
  } catch (error) {
    console.log("Error empresas no inscriptas: " + error);
    return res.status(500).json({
      message:
        "Error al traer todas las empresas comercializadoras no inscriptas este año, intentalo de nuevo mas tarde",
    });
  }
};

module.exports = {
  getComercializadorasAutorizadasEsteAnio,
  getComercializadorasAutorizadasaniosanteriores,
};
