const pool = require("../config/db");
const { paginacion } = require("../utils/paginacion/paginacion");

//Consulta para traer los asesores inscriptos
const verAsesoresInscriptos = async (req, res) => {
  let { pagina } = req?.body;

  let offset = (pagina - 1) * 10;

  try {
    const consultaPaginas = `
    WITH asesores_ordenados AS (
    SELECT 
    a.*,
    ROW_NUMBER() OVER (
      PARTITION BY a.id_usuario
      ORDER BY a.fecha_creacion_asesor DESC
    ) AS rn
  FROM asesores a),
  asesores_validos AS (
  SELECT ao.id_asesor
  FROM asesores_ordenados ao
  WHERE ao.rn = 1
  AND (
    
    -- pago aprobado del usuario
    EXISTS (
      SELECT 1
      FROM pagos p
      WHERE p.id_usuario = ao.id_usuario
      AND p.estado_de_pago = 'aprobado'
    )

    OR

    -- empresa vinculada con pago aprobado
    EXISTS (
        SELECT 1
    FROM asesor_empresa ae
    JOIN empresas e ON e.id_empresa = ae.id_empresa
    JOIN pagos p ON p.id_usuario = e.id_usuario
    WHERE ae.id_asesor = ao.id_asesor
    AND p.estado_de_pago = 'aprobado'
    ))
      )
  SELECT 
  CEIL(COUNT(*) / 10) AS total_paginas
  FROM asesores_validos`;

    const consulta = `WITH asesores_ordenados AS (
  SELECT 
    a.*,
    ROW_NUMBER() OVER (
      PARTITION BY a.id_usuario
      ORDER BY a.fecha_creacion_asesor DESC
    ) AS rn
  FROM asesores a)
  SELECT
  ao.id_asesor,
  ao.nombre_y_apellido_asesor AS nombre,
  -- ao.numero_matricula_asesor AS matricula,
  ao.telefono_asesor AS telefono
  -- ao.email_asesor AS email,
  -- ao.titulo_asesor AS titulo,
  -- ao.fecha_creacion_asesor
  FROM asesores_ordenados ao
  WHERE ao.rn = 1
  AND (
  -- pago aprobado del propio usuario
  EXISTS (
    SELECT 1
    FROM pagos p
    WHERE p.id_usuario = ao.id_usuario
    AND p.estado_de_pago = 'aprobado'
  )

  OR

  -- empresa relacionada con pago aprobado
  EXISTS (
    SELECT 1
    FROM asesor_empresa ae
    JOIN empresas e ON e.id_empresa = ae.id_empresa
    JOIN pagos p ON p.id_usuario = e.id_usuario
    WHERE ae.id_asesor = ao.id_asesor
    AND p.estado_de_pago = 'aprobado'
  ))
  ORDER BY ao.nombre_y_apellido_asesor
    LIMIT 10 OFFSET ?`;

    const [respuesta] = await pool.query(consulta, [offset || 0]);

    // if (respuesta.length === 0) {
    //   return res
    //     .status(404)
    //     .json({ message: "No se encontraron asesores inscriptos" });
    // }

    const [resPaginas] = await pool.query(consultaPaginas);

    const total_paginas = resPaginas[0].total_paginas;

    // if (resPaginas.length === 0) {
    //   return res.status(400).json({ message: "Error al traer las paginas" });
    // }

    // if (offset > total_paginas * 10 || offset === total_paginas * 10) {
    //   return res.status(400).json({ message: "Pagina inexistente" });
    // }

    const { anterior, posterior } = paginacion(offset, total_paginas);

    let data = {
      empresas: respuesta,
      anterior,
      posterior,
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
  let { pagina } = req.body;

  let offset = (pagina - 1) * 10;

  try {
    const consultaPaginas = `
    WITH asesores_ordenados AS (
    SELECT 
    a.*,
    ROW_NUMBER() OVER (
      PARTITION BY a.id_usuario
      ORDER BY a.fecha_creacion_asesor DESC
    ) AS rn
  FROM asesores a),
  asesores_validos AS (
  SELECT ao.id_asesor
  FROM asesores_ordenados ao
  WHERE ao.rn = 1
  AND (
    
    -- pago aprobado del usuario
    EXISTS (
      SELECT 1
      FROM pagos p
      WHERE p.id_usuario = ao.id_usuario
      AND p.estado_de_pago != 'aprobado'
    )

    OR

    -- empresa vinculada con pago aprobado
    EXISTS (
        SELECT 1
    FROM asesor_empresa ae
    JOIN empresas e ON e.id_empresa = ae.id_empresa
    JOIN pagos p ON p.id_usuario = e.id_usuario
    WHERE ae.id_asesor = ao.id_asesor
    AND p.estado_de_pago != 'aprobado'
    ))
      )
  SELECT 
  CEIL(COUNT(*) / 10) AS total_paginas
  FROM asesores_validos`;

    const consulta = `WITH asesores_ordenados AS (
  SELECT 
    a.*,
    ROW_NUMBER() OVER (
      PARTITION BY a.id_usuario
      ORDER BY a.fecha_creacion_asesor DESC
    ) AS rn
  FROM asesores a)
  SELECT
  ao.id_asesor,
  ao.nombre_y_apellido_asesor AS nombre,
  -- ao.numero_matricula_asesor AS matricula,
  ao.telefono_asesor AS telefono
  -- ao.email_asesor AS email,
  -- ao.titulo_asesor AS titulo,
  -- ao.fecha_creacion_asesor
  FROM asesores_ordenados ao
  WHERE ao.rn = 1
  AND (
  -- pago aprobado del propio usuario
  EXISTS (
    SELECT 1
    FROM pagos p
    WHERE p.id_usuario = ao.id_usuario
    AND p.estado_de_pago != 'aprobado'
  )

  OR

  -- empresa relacionada con pago aprobado
  EXISTS (
    SELECT 1
    FROM asesor_empresa ae
    JOIN empresas e ON e.id_empresa = ae.id_empresa
    JOIN pagos p ON p.id_usuario = e.id_usuario
    WHERE ae.id_asesor = ao.id_asesor
    AND p.estado_de_pago != 'aprobado'
  ))
  ORDER BY ao.nombre_y_apellido_asesor
    LIMIT 10 OFFSET ?`;

    const [respuesta] = await pool.query(consulta, [offset || 0]);

    // if (respuesta.length === 0) {
    //   return res
    //     .status(404)
    //     .json({ message: "No se encontraron asesores no inscriptos" });
    // }

    const [resPaginas] = await pool.query(consultaPaginas);

    const total_paginas = resPaginas[0].total_paginas;

    // if (resPaginas.length === 0) {
    //   return res.status(400).json({ message: "Error al traer las paginas" });
    // }

    // if (offset > total_paginas * 10 || offset === total_paginas * 10) {
    //   return res.status(400).json({ message: "Pagina inexistente" });
    // }

    const { anterior, posterior } = paginacion(offset, total_paginas);

    let data = {
      empresas: respuesta,
      anterior,
      posterior,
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
  verAsesoresInscriptos,
  verAsesoresNoInscriptos,
  infoAsesor,
};
