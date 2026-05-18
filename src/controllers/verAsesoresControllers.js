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
    YEAR(a.fecha_creacion_asesor) AS anio,
    MONTH(a.fecha_creacion_asesor) AS mes
    FROM asesores a`;

    if (tipo === "inscriptas") {
      consulta =
        consulta +
        `-- pago aprobado del propio usuario
    WHERE(
    EXISTS (
      SELECT 1
      FROM pagos p
      WHERE p.id_usuario = a.id_usuario
      AND p.estado_de_pago = 'aprobado')
      
      OR

    -- empresa relacionada con pago aprobado
    EXISTS (
      SELECT 1
      FROM asesor_empresa ae
      JOIN empresas e ON e.id_empresa = ae.id_empresa
      JOIN pagos p ON p.id_usuario = e.id_usuario
      WHERE ae.id_asesor = a.id_asesor
      AND p.estado_de_pago = 'aprobado'))  `;
    } else if (tipo === "no inscriptas") {
      consulta =
        consulta +
        `-- pago aprobado del propio usuario
    WHERE(
    EXISTS (
      SELECT 1
      FROM pagos p
      WHERE p.id_usuario = a.id_usuario
      AND p.estado_de_pago != 'aprobado')
 
      OR

      -- empresa relacionada con pago aprobado
    EXISTS (
      SELECT 1
      FROM asesor_empresa ae
      JOIN empresas e ON e.id_empresa = ae.id_empresa
      LEFT JOIN pagos p ON p.id_usuario = e.id_usuario
      WHERE ae.id_asesor = a.id_asesor
      AND p.estado_de_pago != 'aprobado'))`;
    }

    consulta =
      consulta +
      `) AS t
	    GROUP BY anio`;

    const [rows] = await pool.query(consulta);

    return res.status(200).json(rows);
  } catch (error) {
    console.log("Error al traer años y meses de asesores: " + error);
    return res.status(500).json({
      message: "Error al traer los años y meses intentelo de nuevo mas tarde",
    });
  }
};

//Consulta para traer los asesores inscriptos
const verAsesoresInscriptos = async (req, res) => {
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
    WITH asesores_ordenados AS (
   SELECT 1
  FROM asesores a
-- pago aprobado del propio usuario
  WHERE(
  EXISTS (
    SELECT 1
    FROM pagos p
    WHERE p.id_usuario = a.id_usuario
    AND p.estado_de_pago = 'aprobado'
  )
  OR
  -- empresa relacionada con pago aprobado
  EXISTS (
    SELECT 1
    FROM asesor_empresa ae
    JOIN empresas e ON e.id_empresa = ae.id_empresa
    JOIN pagos p ON p.id_usuario = e.id_usuario
    WHERE ae.id_asesor = a.id_asesor
    AND p.estado_de_pago = 'aprobado'
  ))
   AND a.fecha_creacion_asesor >= CONCAT(?, '-03-01')
    AND a.fecha_creacion_asesor < CONCAT(? + 1, '-03-01')`;

    const datos = [anio, anio];
    const datos2 = [anio, anio];

    let consulta = `SELECT
  a.id_asesor,
  a.nombre_y_apellido_asesor AS nombre,
  a.telefono_asesor AS telefono
  FROM asesores a
-- pago aprobado del propio usuario
  WHERE(
  EXISTS (
    SELECT 1
    FROM pagos p
    WHERE p.id_usuario = a.id_usuario
    AND p.estado_de_pago = 'aprobado'
  )
  OR
  -- empresa relacionada con pago aprobado
  EXISTS (
    SELECT 1
    FROM asesor_empresa ae
    JOIN empresas e ON e.id_empresa = ae.id_empresa
    JOIN pagos p ON p.id_usuario = e.id_usuario
    WHERE ae.id_asesor = a.id_asesor
    AND p.estado_de_pago = 'aprobado'
  ))
   AND a.fecha_creacion_asesor >= CONCAT(?, '-03-01')
    AND a.fecha_creacion_asesor < CONCAT(? + 1, '-03-01')`;

    if (mes) {
      consulta = consulta + ` AND MONTH(a.fecha_creacion_asesor) = ?`;
      consultaPaginas =
        consultaPaginas + ` AND MONTH(a.fecha_creacion_asesor) = ?`;
      datos.push(mes);
      datos2.push(mes);
    }

    if (nombre) {
      consulta = consulta + ` AND a.nombre_y_apellido_asesor LIKE ?`;
      consultaPaginas =
        consultaPaginas + ` AND a.nombre_y_apellido_asesor LIKE ?`;
      datos.push(`%${nombre}%`);
      datos2.push(`%${nombre}%`);
    }

    consultaPaginas =
      consultaPaginas +
      ` )
    SELECT
    CEIL(COUNT(*) / 10) AS total_paginas
    FROM asesores_ordenados`;

    consulta = consulta + ` LIMIT 10 OFFSET ?`;

    datos.push(offset || 0);

    const [respuesta] = await pool.query(consulta, datos);
    const [resPaginas] = await pool.query(consultaPaginas, datos2);

    const total_paginas = resPaginas[0].total_paginas;

    const { anterior, posterior } = paginacion(offset, total_paginas);

    let data = {
      asesores: respuesta,
      anterior,
      posterior,
      anio,
      mes,
    };

    return res.status(200).json(data);
  } catch (error) {
    console.log("Error al traer asesores inscriptos: " + error);
    return res.status(500).json({
      message:
        "Error al traer los asesores inscriptos, intentelo de nuevo mas tarde",
    });
  }
};

//Consulta para traer los asesores no inscriptos
const verAsesoresNoInscriptos = async (req, res) => {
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
    WITH asesores_ordenados AS (
   SELECT 1
  FROM asesores a
-- pago aprobado del propio usuario
  WHERE(
  EXISTS (
    SELECT 1
    FROM pagos p
    WHERE p.id_usuario = a.id_usuario
    AND p.estado_de_pago != 'aprobado'
  )
  OR
  -- empresa relacionada con pago aprobado
  EXISTS (
    SELECT 1
    FROM asesor_empresa ae
    JOIN empresas e ON e.id_empresa = ae.id_empresa
    LEFT JOIN pagos p ON p.id_usuario = e.id_usuario
    WHERE ae.id_asesor = a.id_asesor
    AND p.estado_de_pago != 'aprobado'
  ))
   AND a.fecha_creacion_asesor >= CONCAT(?, '-03-01')
    AND a.fecha_creacion_asesor < CONCAT(? + 1, '-03-01')`;

    const datos = [anio, anio];
    const datos2 = [anio, anio];

    let consulta = `
  SELECT
  a.id_asesor,
  a.nombre_y_apellido_asesor AS nombre,
  a.telefono_asesor AS telefono
 FROM asesores a
-- pago aprobado del propio usuario
  WHERE(
  EXISTS (
    SELECT 1
    FROM pagos p
    WHERE p.id_usuario = a.id_usuario
    AND p.estado_de_pago != 'aprobado'
  )
  OR
  -- empresa relacionada con pago aprobado
  EXISTS (
    SELECT 1
    FROM asesor_empresa ae
    JOIN empresas e ON e.id_empresa = ae.id_empresa
    LEFT JOIN pagos p ON p.id_usuario = e.id_usuario
    WHERE ae.id_asesor = a.id_asesor
    AND p.estado_de_pago != 'aprobado'
  ))
   AND a.fecha_creacion_asesor >= CONCAT(?, '-03-01')
    AND a.fecha_creacion_asesor < CONCAT(? + 1, '-03-01')`;

    if (mes) {
      consulta = consulta + ` AND MONTH(a.fecha_creacion_asesor) = ?`;
      consultaPaginas =
        consultaPaginas + ` AND MONTH(a.fecha_creacion_asesor) = ?`;
      datos.push(mes);
      datos2.push(mes);
    }

    if (nombre) {
      consulta = consulta + ` AND a.nombre_y_apellido_asesor LIKE ?`;
      consultaPaginas =
        consultaPaginas + ` AND a.nombre_y_apellido_asesor LIKE ?`;
      datos.push(`%${nombre}%`);
      datos2.push(`%${nombre}%`);
    }

    consultaPaginas =
      consultaPaginas +
      ` )
    SELECT
    CEIL(COUNT(*) / 10) AS total_paginas
    FROM asesores_ordenados`;

    consulta = consulta + ` LIMIT 10 OFFSET ?`;

    datos.push(offset || 0);

    const [respuesta] = await pool.query(consulta, datos);
    const [resPaginas] = await pool.query(consultaPaginas, datos2);

    const total_paginas = resPaginas[0].total_paginas;

    const { anterior, posterior } = paginacion(offset, total_paginas);

    let data = {
      asesores: respuesta,
      anterior,
      posterior,
      anio,
      mes,
    };

    return res.status(200).json(data);
  } catch (error) {
    console.log("Error al traer asesores no inscriptos: " + error);
    return res.status(500).json({
      message:
        "Error al traer los asesores no inscriptos intentelo de nuevo mas tarde",
    });
  }
};

//trae la informacion de un asesor y sus empresas
const infoAsesor = async (req, res) => {
  try {
    const { id_asesor } = req.params;

    const consultaAsesor = `SELECT
    a.id_asesor,
    a.id_usuario,
    a.nombre_y_apellido_asesor,
    a.dni_asesor,
    a.telefono_asesor,
    a.email_asesor,
    a.domicilio_asesor,
    a.titulo_asesor,
    a.numero_matricula_asesor,
    a.titulo_otorgado_asesor
    FROM asesores a
    WHERE id_asesor = ?`;

    const [respuestaAsesor] = await pool.query(consultaAsesor, [id_asesor]);

    if (respuestaAsesor.length === 0) {
      return res
        .status(404)
        .json({ message: "No se encontro info de este asesor" });
    }

    const consultaEmpresa = `SELECT
    e.id_empresa,
    e.tipo_empresa,
    e.subtipo_empresa,
    e.nombre_empresa,
    e.domicilio_legal_empresa,
    e.localidad_empresa,
    e.departamento_empresa,
    e.provincia_empresa,
    e.telefono_empresa,
    e.email_empresa,
    e.titular_empresa,
    e.domicilio_titular,
    e.localidad_titular,
    e.departamento_titular,
    e.provincia_titular,
    e.telefono_titular,
    e.email_titular,
    ae.id_asesor_empresa,
    ae.hora_desde,
    ae.hora_hasta,
    GROUP_CONCAT(
    DISTINCT d.dia
    ORDER BY FIELD(d.dia,
      'lunes','martes','miércoles','jueves','viernes','sábado','domingo'
    )
    SEPARATOR '-'
  ) AS dias
   FROM empresas e
   JOIN asesor_empresa ae ON e.id_empresa = ae.id_empresa
   LEFT JOIN dias d ON d.id_asesor_empresa = ae.id_asesor_empresa AND d.estado_dia = 1
    WHERE ae.id_asesor = ?
    GROUP BY ae.id_asesor_empresa
    ORDER BY e.nombre_empresa;`;

    const [respuestaEmpresas] = await pool.query(consultaEmpresa, [id_asesor]);

    if (respuestaEmpresas.length === 0) {
      return res.status(404).json({
        message: "No se encontraron empresas asociadas a este asesor",
      });
    }

    return res.status(200).json({
      asesor: respuestaAsesor[0],
      empresas: respuestaEmpresas,
    });
  } catch (error) {
    console.log("Error al traer info asesor: " + error);
    return res.status(500).json({
      message:
        "Error al traer la info de un asesor intentelo de nuevo mas tarde",
    });
  }
};

module.exports = {
  getAnioYMeses,
  verAsesoresInscriptos,
  verAsesoresNoInscriptos,
  infoAsesor,
};
