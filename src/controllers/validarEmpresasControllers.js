const pool = require("../config/db");
const { paginacion } = require("../utils/paginacion/paginacion");

const getEmpresasDocumentosRevision = async (req, res) => {
  let { pagina } = req?.body;

  let offset = (pagina - 1) * 10;

  try {
    const consulta = `
 WITH empresas_sin_pago AS (
    SELECT
        e.id_usuario,
        e.id_empresa AS id_entidad,
        e.nombre_empresa AS nombre_entidad,
        'empresa' AS tipo,
        MAX(a.fecha_creacion_autorizacion) AS ultima_autorizacion,
        p.estado_de_pago,
        YEAR(p.fecha_creacion_pago) AS anio_pago,
        YEAR(e.fecha_creacion_empresa) AS fecha_entidad
    FROM empresas e
    JOIN autorizaciones a ON a.id_empresa = e.id_empresa
    JOIN documentos d ON d.id_autorizacion = a.id_autorizacion
    LEFT JOIN pagos p 
        ON p.id_usuario = e.id_usuario

    WHERE NOT EXISTS (
        SELECT 1
        FROM pagos px
        WHERE px.id_usuario = e.id_usuario
          AND (px.estado_de_pago = 'aprobado'
          AND YEAR(px.fecha_creacion_pago) = YEAR(e.fecha_creacion_empresa))
          OR p.id_pago is not null
    )
    GROUP BY
        e.id_usuario,
        e.id_empresa,
        e.nombre_empresa,
        p.estado_de_pago,
        YEAR(p.fecha_creacion_pago),
        YEAR(e.fecha_creacion_empresa)
),

asesores_sin_pago AS (
    SELECT
        s.id_usuario,
        s.id_asesor AS id_entidad,
        s.nombre_y_apellido_asesor AS nombre_entidad,
        'asesor' AS tipo,
        MAX(a.fecha_creacion_autorizacion) AS ultima_autorizacion,
        p.estado_de_pago,
        YEAR(p.fecha_creacion_pago) AS anio_pago,
        YEAR(s.fecha_creacion_asesor) AS fecha_entidad
    FROM asesores s
    JOIN autorizaciones a ON a.id_asesor = s.id_asesor
    JOIN documentos d ON d.id_autorizacion = a.id_autorizacion
    LEFT JOIN pagos p ON p.id_usuario = s.id_usuario
    WHERE NOT EXISTS (
        SELECT 1
        FROM pagos px
        WHERE px.id_usuario = s.id_usuario
          AND (px.estado_de_pago = 'aprobado'
          AND YEAR(px.fecha_creacion_pago) = YEAR(s.fecha_creacion_asesor))
          OR p.id_pago is not null
    )
    GROUP BY
        s.id_usuario,
        s.id_asesor,
        s.nombre_y_apellido_asesor,
        p.estado_de_pago,
        YEAR(p.fecha_creacion_pago),
        YEAR(s.fecha_creacion_asesor)
)

SELECT *
FROM (
    SELECT * FROM empresas_sin_pago
    UNION ALL
    SELECT * FROM asesores_sin_pago
) AS union_result
ORDER BY id_entidad
  LIMIT 10 OFFSET ?`;

    const [respuesta] = await pool.query(consulta, [offset || 0]);

    const consultaPaginas = `
    WITH entidades_filtradas AS (
 WITH empresas_sin_pago AS (
    SELECT 1
    FROM empresas e
    JOIN autorizaciones a ON a.id_empresa = e.id_empresa
    JOIN documentos d ON d.id_autorizacion = a.id_autorizacion
    LEFT JOIN pagos p 
        ON p.id_usuario = e.id_usuario

    WHERE NOT EXISTS (
        SELECT 1
        FROM pagos px
        WHERE px.id_usuario = e.id_usuario
          AND (px.estado_de_pago = 'aprobado'
          AND YEAR(px.fecha_creacion_pago) = YEAR(e.fecha_creacion_empresa))
          OR p.id_pago is not null
    )
    GROUP BY
        e.id_usuario,
        e.id_empresa,
        e.nombre_empresa,
        p.estado_de_pago,
        YEAR(p.fecha_creacion_pago),
        YEAR(e.fecha_creacion_empresa)
),

asesores_sin_pago AS (
    SELECT 1
    FROM asesores s
    JOIN autorizaciones a ON a.id_asesor = s.id_asesor
    JOIN documentos d ON d.id_autorizacion = a.id_autorizacion
    LEFT JOIN pagos p ON p.id_usuario = s.id_usuario
    WHERE NOT EXISTS (
        SELECT 1
        FROM pagos px
        WHERE px.id_usuario = s.id_usuario
          AND (px.estado_de_pago = 'aprobado'
          AND YEAR(px.fecha_creacion_pago) = YEAR(s.fecha_creacion_asesor))
          OR p.id_pago is not null
    )
    GROUP BY
        s.id_usuario,
        s.id_asesor,
        s.nombre_y_apellido_asesor,
        p.estado_de_pago,
        YEAR(p.fecha_creacion_pago),
        YEAR(s.fecha_creacion_asesor)
)

SELECT *
FROM (
    SELECT * FROM empresas_sin_pago
    UNION ALL
    SELECT * FROM asesores_sin_pago
) AS union_result
    )
    SELECT
    CEIL(COUNT(*) / 10) AS total_paginas
    FROM entidades_filtradas`;

    const [resPaginas] = await pool.query(consultaPaginas);

    const total_paginas = resPaginas[0].total_paginas;

    if (resPaginas.length === 0) {
      return res.status(400).json({ message: "Error al traer las paginas" });
    }

    const { anterior, posterior } = paginacion(offset, total_paginas);

    let data = {
      documentos: respuesta,
      anterior,
      posterior,
    };

    return res.status(200).json(data);
  } catch (error) {
    console.log("Error documentos en revision: " + error);
    return res.status(500).json({
      message:
        "Error al traer las empresas con documentos en revision, intenelo de nuevo mas tarde",
    });
  }
};

const getEmpresasComprobantesRevision = async (req, res) => {
  let { pagina } = req?.body;

  let offset = (pagina - 1) * 10;

  try {
    const consulta = `
  SELECT *
  FROM (
    -- Documentos de empresas (comprobante_de_pago)
    SELECT
        e.id_usuario,
        e.id_empresa AS id_entidad,
        e.nombre_empresa AS nombre_entidad,
        'empresa' AS tipo,
        COUNT(d.id_documento) AS documentos_en_revision,
        MAX(a.fecha_creacion_autorizacion) AS ultima_autorizacion,
        d.id_pago
    FROM empresas e
    JOIN autorizaciones a ON a.id_empresa = e.id_empresa
    JOIN documentos d ON d.id_autorizacion = a.id_autorizacion
    WHERE (d.estado_revision_documento = 'en revision'
    OR d.estado_revision_documento = "rechazado")
      AND d.tipo_documento = 'comprobante_de_pago'
    GROUP BY e.id_usuario, e.id_empresa, e.nombre_empresa,d.id_pago
  
    UNION ALL
  
    -- Documentos de asesores (comprobante_de_pago)
    SELECT
        s.id_usuario,
        s.id_asesor AS id_entidad,
        s.nombre_y_apellido_asesor AS nombre_entidad,
        'asesor' AS tipo,
        COUNT(d.id_documento) AS documentos_en_revision,
        MAX(a.fecha_creacion_autorizacion) AS ultima_autorizacion,
        d.id_pago
    FROM asesores s
    JOIN autorizaciones a ON a.id_asesor = s.id_asesor
    JOIN documentos d ON d.id_autorizacion = a.id_autorizacion
    WHERE (d.estado_revision_documento = 'en revision'
    OR d.estado_revision_documento = "rechazado")
      AND d.tipo_documento = 'comprobante_de_pago'
    GROUP BY s.id_usuario, s.id_asesor, s.nombre_y_apellido_asesor,d.id_pago
  ) AS union_result
  ORDER BY nombre_entidad
  LIMIT 10 OFFSET ?`;

    const [respuesta] = await pool.query(consulta, [offset || 0]);

    const consultaPaginas = `
    WITH entidades_filtradas AS (
 WITH empresas_con_pago AS (
SELECT 1
    FROM empresas e
    JOIN autorizaciones a ON a.id_empresa = e.id_empresa
    JOIN documentos d ON d.id_autorizacion = a.id_autorizacion
    WHERE (d.estado_revision_documento = 'en revision'
    OR d.estado_revision_documento = "rechazado")
      AND d.tipo_documento = 'comprobante_de_pago'
    GROUP BY e.id_usuario, e.id_empresa, e.nombre_empresa,d.id_pago),

asesores_con_pago AS (
SELECT 1
    FROM asesores s
    JOIN autorizaciones a ON a.id_asesor = s.id_asesor
    JOIN documentos d ON d.id_autorizacion = a.id_autorizacion
    WHERE (d.estado_revision_documento = 'en revision'
    OR d.estado_revision_documento = "rechazado")
      AND d.tipo_documento = 'comprobante_de_pago'
    GROUP BY s.id_usuario, s.id_asesor, s.nombre_y_apellido_asesor,d.id_pago
)

SELECT *
FROM (
    SELECT * FROM empresas_con_pago
    UNION ALL
    SELECT * FROM asesores_con_pago
) AS union_result
    )
    SELECT
    CEIL(COUNT(*) / 10) AS total_paginas
    FROM entidades_filtradas`;

    const [resPaginas] = await pool.query(consultaPaginas);

    const total_paginas = resPaginas[0].total_paginas;

    const { anterior, posterior } = paginacion(offset, total_paginas);

    let data = {
      comprobantes: respuesta,
      anterior,
      posterior,
    };

    return res.status(200).json(data);
  } catch (error) {
    console.log(
      "Error al traer las empresas con comprobantes en revision: " + error
    );
    return res.status(500).json({
      messaeg:
        "Error al traer las empresas con comprobantes en revision, intentelo de nuevo mas tarde",
    });
  }
};

const getDocumentosYComprobantesBuscar = async (req, res) => {
  try {
    const { nombre } = req.body;
    let data = {};

    const consultaDocumentos = `
-- Documentos de empresas
SELECT
    e.id_usuario,
    e.id_empresa AS id_entidad,
    e.nombre_empresa AS nombre_entidad,
    'empresa' AS tipo,
    MAX(a.fecha_creacion_autorizacion) AS ultima_autorizacion
FROM empresas e
JOIN autorizaciones a ON a.id_empresa = e.id_empresa
JOIN documentos d ON d.id_autorizacion = a.id_autorizacion
LEFT JOIN pagos p ON p.id_usuario = e.id_usuario
WHERE p.id_usuario IS NULL
AND e.nombre_empresa LIKE ?
GROUP BY e.id_usuario, e.id_empresa, e.nombre_empresa

UNION ALL

-- Documentos de asesores
SELECT
    s.id_usuario,
    s.id_asesor AS id_entidad,
    s.nombre_y_apellido_asesor AS nombre_entidad,
    'asesor' AS tipo,
    MAX(a.fecha_creacion_autorizacion) AS ultima_autorizacion
FROM asesores s
JOIN autorizaciones a ON a.id_asesor = s.id_asesor
JOIN documentos d ON d.id_autorizacion = a.id_autorizacion
LEFT JOIN pagos p ON p.id_usuario = s.id_usuario
WHERE p.id_usuario IS NULL
AND s.nombre_y_apellido_asesor LIKE ?
GROUP BY s.id_usuario, s.id_asesor, s.nombre_y_apellido_asesor

ORDER BY nombre_entidad;`;

    const [resDocumentos] = await pool.query(consultaDocumentos, [
      `%${nombre}%`,
      `%${nombre}%`,
    ]);

    data = { resDocumentos };

    const consultaComprobantes = `
          -- Documentos de empresas (comprobante_de_pago)
SELECT
    e.id_usuario,
    e.id_empresa AS id_entidad,
    e.nombre_empresa AS nombre_entidad,
    'empresa' AS tipo,
    COUNT(d.id_documento) AS documentos_en_revision,
    MAX(a.fecha_creacion_autorizacion) AS ultima_autorizacion
FROM empresas e
JOIN autorizaciones a ON a.id_empresa = e.id_empresa
JOIN documentos d ON d.id_autorizacion = a.id_autorizacion
WHERE d.estado_revision_documento = 'en revision'
  AND d.tipo_documento = 'comprobante_de_pago'
  AND e.nombre_empresa LIKE ? 
GROUP BY e.id_usuario, e.id_empresa, e.nombre_empresa

UNION ALL

-- Documentos de asesores (comprobante_de_pago)
SELECT
    s.id_usuario,
    s.id_asesor AS id_entidad,
    s.nombre_y_apellido_asesor AS nombre_entidad,
    'asesor' AS tipo,
    COUNT(d.id_documento) AS documentos_en_revision,
    MAX(a.fecha_creacion_autorizacion) AS ultima_autorizacion
FROM asesores s
JOIN autorizaciones a ON a.id_asesor = s.id_asesor
JOIN documentos d ON d.id_autorizacion = a.id_autorizacion
WHERE d.estado_revision_documento = 'en revision'
  AND d.tipo_documento = 'comprobante_de_pago'
  AND s.nombre_y_apellido_asesor LIKE ?
GROUP BY s.id_usuario, s.id_asesor, s.nombre_y_apellido_asesor

ORDER BY nombre_entidad`;

    const [resComprobantes] = await pool.query(consultaComprobantes, [
      `%${nombre}%`,
      `%${nombre}%`,
    ]);

    data = { ...data, resComprobantes };

    return res.status(200).json(data);
  } catch (error) {
    console.log("Error al buscar documentos y comprobantes: " + error);
    return res.status(500).json({
      message:
        "Ocurrio un error al buscar docuemntos y comprobantes de dicha entidad",
    });
  }
};

const getDocumentosEmpresa = async (req, res) => {
  try {
    const { id } = req.params;
    const { tipo } = req.body;

    let consulta;

    if (tipo === "empresa") {
      consulta = `
    SELECT
      e.nombre_empresa AS nombre_entidad,
      d.fecha_creacion_documento AS fecha,
      d.tipo_documento,
      d.nombre_documento,
      d.estado_revision_documento,
      d.link_documento,
      d.id_documento
    FROM documentos d
    JOIN autorizaciones a ON d.id_autorizacion = a.id_autorizacion        
    JOIN empresas e ON a.id_empresa = e.id_empresa
    WHERE e.id_empresa = ?
      AND d.tipo_documento != "comprobante"
      AND d.tipo_documento != "comprobante_de_pago"
  `;
    } else if (tipo === "asesor") {
      consulta = `
    SELECT
      s.nombre_y_apellido_asesor AS nombre_entidad,
      d.fecha_creacion_documento AS fecha,
      d.tipo_documento,
      d.nombre_documento,
      d.estado_revision_documento,
      d.link_documento,
      d.id_documento
    FROM documentos d
    JOIN autorizaciones a ON d.id_autorizacion = a.id_autorizacion        
    JOIN asesores s ON a.id_asesor = s.id_asesor
    WHERE s.id_asesor = ?
      AND d.tipo_documento != "comprobante"
      AND d.tipo_documento != "comprobante_de_pago"
  `;
    }

    const [rows] = await pool.query(consulta, [id]);

    if (rows.length === 0) {
      return res
        .status(404)
        .json({ message: "No se encontraron documentos de esta empresa" });
    }

    return res.status(200).json(rows);
  } catch (error) {
    console.log("Error al traer los documentos: " + error);
    return res.status(500).json({
      message: "Error al traer los documentos, intentelo de nuevo mas tarde",
    });
  }
};

const getComprobantesEmpresa = async (req, res) => {
  try {
    const { id_empresa } = req.params;

    const { tipo } = req.body;

    let consulta;

    if (tipo === "empresa") {
      consulta = `
    SELECT
      e.nombre_empresa AS nombre_entidad,
      e.id_usuario,
      d.fecha_creacion_documento AS fecha,
      d.tipo_documento,
      d.nombre_documento,
      d.estado_revision_documento,
      d.link_documento,
      d.id_documento,
      d.id_pago
    FROM documentos d
    JOIN autorizaciones a ON d.id_autorizacion = a.id_autorizacion        
    JOIN empresas e ON a.id_empresa = e.id_empresa
    WHERE e.id_empresa = ?
      AND d.tipo_documento = "comprobante_de_pago"
  `;
    } else if (tipo === "asesor") {
      consulta = `
    SELECT
      s.nombre_y_apellido_asesor AS nombre_entidad,
      s.id_usuario,
      d.fecha_creacion_documento AS fecha,
      d.tipo_documento,
      d.nombre_documento,
      d.estado_revision_documento,
      d.link_documento,
      d.id_documento
    FROM documentos d
    JOIN autorizaciones a ON d.id_autorizacion = a.id_autorizacion        
    JOIN asesores s ON a.id_asesor = s.id_asesor
    WHERE s.id_asesor = ?
      AND d.tipo_documento = "comprobante_de_pago"
  `;
    }

    const [respuesta] = await pool.query(consulta, [id_empresa]);

    if (respuesta.length === 0) {
      return res
        .status(404)
        .json({ message: "No se encontraron comprobantes de esta empresa" });
    }

    const { id_usuario } = respuesta[0];

    const consultaPago = `
      SELECT
      monto_pago,
      fecha_vencimiento_pago,
      estado_pago,
      fecha_creacion_pago
      FROM pagos
      WHERE id_usuario = ?
      `;

    const [respuestaPago] = await pool.query(consultaPago, [id_usuario]);

    if (respuestaPago.length === 0) {
      return res
        .status(404)
        .json({ message: "No se encontraron pagos para este usuario" });
    }

    const datos = {
      comprobantes: respuesta,
      pago: respuestaPago[0],
    };

    return res.status(200).json(datos);
  } catch (error) {
    console.log("Error al traer los comprobantes: " + error);
    return res.status(500).json({
      message: "Error al traer los comprobantes, intentalo de nuevo mas tarde",
    });
  }
};

const updateEstadoDocumento = async (req, res) => {
  let connection;

  try {
    const { id_documento } = req.params;
    const {
      id_empleado,
      tipo_documento,
      nuevoEstado,
      comentario_documento,
    } = req.body;

    if (!id_documento) {
      return res.status(400).json({
        message: "Falta el id_documento en los parámetros",
      });
    }

    if (!id_empleado || !tipo_documento || !nuevoEstado) {
      return res.status(400).json({
        message: "Faltan datos obligatorios (id_empleado, tipo_documento, nuevoEstado)",
      });
    }

    connection = await pool.getConnection();
    await connection.beginTransaction();

    // 1. Actualizar estado y comentario del documento
    const consultaUpdate = `
      UPDATE documentos
      SET estado_revision_documento = ?,
          comentario_documento = ?
      WHERE id_documento = ?
    `;

    const [respuestaUpdate] = await connection.query(consultaUpdate, [
      nuevoEstado,
      comentario_documento ?? null,
      id_documento,
    ]);

    if (respuestaUpdate.affectedRows === 0) {
      throw Object.assign(
        new Error("No se encontró el documento o no se pudo actualizar"),
        { status: 404 }
      );
    }

    // 2. Registrar movimiento del empleado
    const accion = `${tipo_documento}-${nuevoEstado}`;

    const consultaMovimiento = `
      INSERT INTO movimientos_empleados (id_empleado, tipo_entidad, accion_realizada, id_entidad)
      VALUES (?, ?, ?, ?)
    `;

    const [respuestaMovimiento] = await connection.query(consultaMovimiento, [
      id_empleado,
      tipo_documento,
      accion,
      id_documento,
    ]);

    if (respuestaMovimiento.affectedRows === 0) {
      throw Object.assign(
        new Error("No se pudo registrar el movimiento del empleado"),
        { status: 500 }
      );
    }

    await connection.commit();

    return res.status(200).json({
      message: "Documento actualizado y movimiento registrado con éxito",
    });
  } catch (error) {
    if (connection) await connection.rollback();
    console.error("Error en updateEstadoDocumento:", error);

    const status = error.status || 500;
    return res.status(status).json({
      message:
        status === 500
          ? "Error al actualizar el estado del documento. Inténtalo nuevamente más tarde."
          : error.message,
      error: error.message,
    });
  } finally {
    if (connection) connection.release();
  }
};

const updateEstadoPago = async (req, res) => {
  let connection;

  try {
    const { id_pago } = req.params;
    const {
      id_empleado,
      nuevoEstado,
      nombre_empresa,
      id_entidadAutorizada,
      tipo_entidad,
    } = req.body;

    if (!id_pago) {
      return res.status(400).json({
        message: "Falta el id_pago en los parámetros",
      });
    }

    if (!id_empleado || !nuevoEstado) {
      return res.status(400).json({
        message: "Faltan datos obligatorios (id_empleado, nuevoEstado)",
      });
    }

    connection = await pool.getConnection();
    await connection.beginTransaction();

    // 1. Actualizar el estado del pago
    const consultaUpdatePago = `
      UPDATE pagos
      SET estado_de_pago = ?,
      fecha_creacion_pago = NOW()
      WHERE id_pago = ?
    `;

    const [respuestaUpdate] = await connection.query(consultaUpdatePago, [
      nuevoEstado,
      id_pago,
    ]);

    if (respuestaUpdate.affectedRows === 0) {
      throw Object.assign(
        new Error("No se encontró el pago o no se pudo actualizar"),
        { status: 404 }
      );
    }

    // 2. Si el pago fue aprobado, habilitar la autorización correspondiente
    if (nuevoEstado === "aprobado") {
      if (!id_entidadAutorizada) {
        throw Object.assign(
          new Error("Falta el id_entidadAutorizada para aprobar la autorización"),
          { status: 400 }
        );
      }

      let whereEntidad = "(id_empresa = ? OR id_asesor = ?)";
      let paramsAutorizacion = [id_entidadAutorizada, id_entidadAutorizada];

      const tipoNormalizado = String(tipo_entidad || "").toLowerCase().trim();
      if (tipoNormalizado === "empresa") {
        whereEntidad = "id_empresa = ?";
        paramsAutorizacion = [id_entidadAutorizada];
      } else if (tipoNormalizado === "asesor") {
        whereEntidad = "id_asesor = ?";
        paramsAutorizacion = [id_entidadAutorizada];
      }

      const [autorizacionRows] = await connection.query(
        `SELECT id_autorizacion
         FROM autorizaciones
         WHERE ${whereEntidad}
           AND estado_autorizacion = 0
         ORDER BY id_autorizacion DESC
         LIMIT 1`,
        paramsAutorizacion
      );

      if (autorizacionRows.length === 0) {
        throw Object.assign(
          new Error("No se encontró una autorización pendiente para aprobar"),
          { status: 404 }
        );
      }

      const { id_autorizacion } = autorizacionRows[0];

      const [respuestaAutorizacion] = await connection.query(
        `UPDATE autorizaciones
         SET estado_autorizacion = 1,
             fecha_creacion_autorizacion = NOW()
         WHERE id_autorizacion = ?`,
        [id_autorizacion]
      );

      if (respuestaAutorizacion.affectedRows === 0) {
        throw Object.assign(
          new Error("No se pudo actualizar la autorización"),
          { status: 500 }
        );
      }
    }

    // 3. Registrar movimiento del empleado
    const accion = `pago-${nuevoEstado} para certificado de ${nombre_empresa ?? ""}`.trim();

    const consultaMovimiento = `
      INSERT INTO movimientos_empleados (id_empleado, tipo_entidad, accion_realizada, id_entidad)
      VALUES (?, ?, ?, ?)
    `;

    const [respuestaMovimiento] = await connection.query(consultaMovimiento, [
      id_empleado,
      "pago",
      accion,
      id_pago,
    ]);

    if (respuestaMovimiento.affectedRows === 0) {
      throw Object.assign(
        new Error("No se pudo registrar el movimiento del empleado"),
        { status: 500 }
      );
    }

    await connection.commit();

    return res.status(200).json({
      message: "Empresa Autorizada con exito",
    });
  } catch (error) {
    if (connection) await connection.rollback();
    console.error("Error en updateEstadoPago:", error);

    const status = error.status || 500;
    return res.status(status).json({
      message:
        status === 500
          ? "Error al actualizar el estado del pago. Inténtalo nuevamente más tarde."
          : error.message,
      error: error.message,
    });
  } finally {
    if (connection) connection.release();
  }
};


const getAllDocumentosByEntidad = async (req, res) => {
  const { id_entidad } = req.params;
  const { tipo, anio } = req.body;

  try {
    let consulta;
    if (tipo === "empresa") {
      consulta = ` SELECT *
FROM (
    SELECT 
	  u.nombre_usuario,
      d.nombre_documento,
      d.id_documento,
      me.fecha_creacion_movimiento_empleado,
      d.tipo_documento,
        ROW_NUMBER() OVER (
            PARTITION BY d.tipo_documento
            ORDER BY me.fecha_creacion_movimiento_empleado DESC
        ) AS rn
    FROM asesores a
    JOIN autorizaciones au ON au.id_asesor = a.id_asesor
    JOIN documentos d ON d.id_autorizacion = au.id_autorizacion
    JOIN movimientos_empleados me 
        ON me.id_entidad = d.id_documento
        AND me.tipo_entidad IN ("documento","comprobante")
	JOIN usuarios u ON u.id_usuario = me.id_empleado
    WHERE a.id_asesor = ?
    AND YEAR(d.fecha_creacion_documento) = ?
) t
WHERE rn = 1`;
    } else if (tipo === "asesor") {
      consulta = `SELECT *
FROM (
    SELECT 
	  u.nombre_usuario,
      d.nombre_documento,
      d.id_documento,
      me.fecha_creacion_movimiento_empleado,
      d.tipo_documento,
        ROW_NUMBER() OVER (
            PARTITION BY d.tipo_documento
            ORDER BY me.fecha_creacion_movimiento_empleado DESC
        ) AS rn
    FROM asesores a
    JOIN autorizaciones au ON au.id_asesor = a.id_asesor
    JOIN documentos d ON d.id_autorizacion = au.id_autorizacion
    JOIN movimientos_empleados me 
        ON me.id_entidad = d.id_documento
        AND me.tipo_entidad IN ("documento","comprobante")
	JOIN usuarios u ON u.id_usuario = me.id_empleado
    WHERE a.id_asesor = ?
    AND YEAR(d.fecha_creacion_documento) = ?
) t
WHERE rn = 1`;
    }

    const [rows] = await pool.query(consulta, [id_entidad, anio]);

    if (rows.length === 0) {
      return res
        .status(404)
        .json({ message: "No se encontraron documentos para la entidad" });
    }

    return res.status(200).json(rows);
  } catch (error) {
    console.log("Error al traer todos los documentos de una entidad: " + error);
    return res
      .status(500)
      .json({ message: "Error al traer todos los documentos de una entidad" });
  }
};

module.exports = {
  getEmpresasDocumentosRevision,
  getEmpresasComprobantesRevision,
  getDocumentosYComprobantesBuscar,
  getDocumentosEmpresa,
  getComprobantesEmpresa,
  updateEstadoDocumento,
  updateEstadoPago,
  getAllDocumentosByEntidad,
};
