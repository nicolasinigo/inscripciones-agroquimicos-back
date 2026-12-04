const pool = require("../config/db");
const path = require("path");
const { paginacion } = require("../utils/paginacion/paginacion");

const get_mostrar_expedientes = async (req, res) => {
  try {
    const { id_empresa } = req.params;


    let presentar = false;
    let impagos = false;
    let pagados = false;
    let rechazados = false;

    const consultaPresentar = `SELECT 1
    FROM expedientes e 
    JOIN pagos_expedientes pe 
      ON e.id_expediente = pe.id_expediente
    JOIN empresas emp
      ON emp.id_empresa = e.id_empresa
    WHERE e.id_empresa = ?
    AND e.notificar = 1
    AND pe.estado_de_pago_expediente = 'notificación'
    AND e.fecha_creacion_expediente >= STR_TO_DATE(
        CONCAT(
          CASE 
            WHEN MONTH(emp.fecha_creacion_empresa) < 3 
              THEN YEAR(emp.fecha_creacion_empresa) - 1
            ELSE YEAR(emp.fecha_creacion_empresa)
          END,
          '-03-01'
        ), '%Y-%m-%d'
      )
    AND e.fecha_creacion_expediente < STR_TO_DATE(
        CONCAT(
          CASE 
            WHEN MONTH(emp.fecha_creacion_empresa) < 3 
              THEN YEAR(emp.fecha_creacion_empresa)
            ELSE YEAR(emp.fecha_creacion_empresa) + 1
          END,
          '-03-01'
        ), '%Y-%m-%d'
      );
    `;

    const consultaImpagos = `SELECT 1
    FROM expedientes e
    JOIN pagos_expedientes pe ON e.id_expediente = pe.id_expediente
    JOIN empresas emp ON emp.id_empresa = e.id_empresa
    WHERE e.id_empresa=? and pe.estado_de_pago_expediente="impago"
        AND e.fecha_creacion_expediente >= STR_TO_DATE(
        CONCAT(
          CASE 
            WHEN MONTH(emp.fecha_creacion_empresa) < 3 
              THEN YEAR(emp.fecha_creacion_empresa) - 1
            ELSE YEAR(emp.fecha_creacion_empresa)
          END,
          '-03-01'
        ), '%Y-%m-%d'
      )
    AND e.fecha_creacion_expediente < STR_TO_DATE(
        CONCAT(
          CASE 
            WHEN MONTH(emp.fecha_creacion_empresa) < 3 
              THEN YEAR(emp.fecha_creacion_empresa)
            ELSE YEAR(emp.fecha_creacion_empresa) + 1
          END,
          '-03-01'
        ), '%Y-%m-%d'
      );
    `;

    const consultaPagados = `SELECT 1 
    FROM expedientes e
    JOIN pagos_expedientes pe ON e.id_expediente = pe.id_expediente
    JOIN empresas emp ON emp.id_empresa  = e.id_empresa 
    WHERE e.id_empresa=? AND pe.estado_de_pago_expediente = "en revision"
        AND e.fecha_creacion_expediente >= STR_TO_DATE(
        CONCAT(
          CASE 
            WHEN MONTH(emp.fecha_creacion_empresa) < 3 
              THEN YEAR(emp.fecha_creacion_empresa) - 1
            ELSE YEAR(emp.fecha_creacion_empresa)
          END,
          '-03-01'
        ), '%Y-%m-%d'
      )
    AND e.fecha_creacion_expediente < STR_TO_DATE(
        CONCAT(
          CASE 
            WHEN MONTH(emp.fecha_creacion_empresa) < 3 
              THEN YEAR(emp.fecha_creacion_empresa)
            ELSE YEAR(emp.fecha_creacion_empresa) + 1
          END,
          '-03-01'
        ), '%Y-%m-%d'
      )
    ORDER BY pe.estado_de_pago_expediente = "aprobado" DESC
    `;

    const consultaRechazados = `SELECT 1
    FROM expedientes e
    JOIN pagos_expedientes pe ON e.id_expediente = pe.id_expediente
    JOIN empresas emp ON emp.id_empresa = e.id_empresa
    WHERE e.id_empresa = ? AND pe.estado_de_pago_expediente = "rechazado"
        AND e.fecha_creacion_expediente >= STR_TO_DATE(
        CONCAT(
          CASE 
            WHEN MONTH(emp.fecha_creacion_empresa) < 3 
              THEN YEAR(emp.fecha_creacion_empresa) - 1
            ELSE YEAR(emp.fecha_creacion_empresa)
          END,
          '-03-01'
        ), '%Y-%m-%d'
      )
    AND e.fecha_creacion_expediente < STR_TO_DATE(
        CONCAT(
          CASE 
            WHEN MONTH(emp.fecha_creacion_empresa) < 3 
              THEN YEAR(emp.fecha_creacion_empresa)
            ELSE YEAR(emp.fecha_creacion_empresa) + 1
          END,
          '-03-01'
        ), '%Y-%m-%d'
      );
    `;

    const [rowsPresentar] = await pool.query(consultaPresentar, [id_empresa]);
    const [rowsImpagos] = await pool.query(consultaImpagos, [id_empresa]);
    const [rowsPagados] = await pool.query(consultaPagados, [id_empresa]);
    const [rowsRechazados] = await pool.query(consultaRechazados, [id_empresa]);

    if (rowsPresentar.length > 0) {
      presentar = true;
    } else if (rowsImpagos.length > 0) {
      impagos = true;
    } else if (rowsPagados.length > 0) {
      pagados = true;
    } else if (rowsRechazados.length > 0) {
      rechazados = true;
    }

    return res.status(200).json({
      presentar,
      impagos,
      pagados,
      rechazados,
    });
  } catch (error) {
    console.log("Error al traer que expediente mostrar primero: " + error);
    return res.status(500).json({
      message:
        "Error al traer que expediente mostrar primero, intentelo de nuevo mas tarde",
    });
  }
};

const get_anios = async (req, res) => {
  try {
    const { id_usuario } = req.params;
    const { tipo } = req.body;

    let consulta;

    if (tipo === "presentar") {
      consulta = `SELECT DISTINCT
      CASE 
        WHEN MONTH(e.fecha_creacion_expediente) < 3 
          THEN YEAR(e.fecha_creacion_expediente) - 1
        ELSE YEAR(e.fecha_creacion_expediente)
      END AS anio
      FROM expedientes e
      JOIN pagos_expedientes pe ON e.id_expediente = pe.id_expediente
      JOIN empresas emp ON emp.id_empresa = e.id_empresa
      WHERE emp.id_usuario = ?
      AND e.notificar = 1
      AND pe.estado_de_pago_expediente = 'notificación'`;
    } else if (tipo === "impagos") {
      consulta = `SELECT DISTINCT
      CASE 
        WHEN MONTH(e.fecha_creacion_expediente) < 3 
          THEN YEAR(e.fecha_creacion_expediente) - 1
        ELSE YEAR(e.fecha_creacion_expediente)
      END AS anio
    FROM expedientes e
    JOIN pagos_expedientes pe ON e.id_expediente = pe.id_expediente
    JOIN empresas emp ON emp.id_empresa = e.id_empresa
    WHERE emp.id_usuario = ?
    AND pe.estado_de_pago_expediente = 'impago'`;
    } else if (tipo === "pagados") {
      consulta = `SELECT DISTINCT
      CASE 
        WHEN MONTH(e.fecha_creacion_expediente) < 3 
          THEN YEAR(e.fecha_creacion_expediente) - 1
        ELSE YEAR(e.fecha_creacion_expediente)
      END AS anio
      FROM expedientes e
      JOIN pagos_expedientes pe ON e.id_expediente = pe.id_expediente
      JOIN empresas emp ON emp.id_empresa = e.id_empresa
      WHERE emp.id_usuario = ?
      AND pe.estado_de_pago_expediente = 'en revision'`;
    } else if (tipo === "rechazados") {
      consulta = `SELECT DISTINCT
      CASE 
        WHEN MONTH(e.fecha_creacion_expediente) < 3 
          THEN YEAR(e.fecha_creacion_expediente) - 1
        ELSE YEAR(e.fecha_creacion_expediente)
      END AS anio
      FROM expedientes e
      JOIN pagos_expedientes pe ON e.id_expediente = pe.id_expediente
      JOIN empresas emp ON emp.id_empresa = e.id_empresa
      WHERE emp.id_usuario = ?
      AND pe.estado_de_pago_expediente = 'rechazado'`;
    }

    const [rows] = await pool.query(consulta, [id_usuario]);

    return res.status(200).json(rows);
  } catch (error) {
    console.log("Error al traer años a mostrar por expedientes: " + error);
    return res.status(500).json({
      message:
        "Error al traer años a mostrar por expedientes, intentelo de nuevo mas tarde",
    });
  }
};

//traer expedientes a presentarse
const traerExpedientes = async (req, res) => {
  const { id_usuario } = req.params;

  const { pagina, anio } = req.body;

  let offset = (pagina - 1) * 10;

  try {
    const consultaPaginas = `
    WITH expedientes_filtrados AS (
    SELECT 1
    FROM expedientes e 
    JOIN pagos_expedientes pe 
      ON e.id_expediente = pe.id_expediente
    JOIN empresas emp
      ON emp.id_empresa = e.id_empresa
    WHERE emp.id_usuario = ?
    AND e.notificar = 1
    AND pe.estado_de_pago_expediente = 'notificación'
    AND e.fecha_creacion_expediente >= STR_TO_DATE(CONCAT(?, '-03-01'), '%Y-%m-%d')
    AND e.fecha_creacion_expediente < STR_TO_DATE(CONCAT(? + 1, '-03-01'), '%Y-%m-%d')
      ) SELECT
      CEIL(COUNT(*) / 10) AS total_paginas
      FROM expedientes_filtrados`;

    const consultaExpediente = `SELECT 
      e.numero_expediente AS numero,
      e.codigo_expediente AS codigo,
      e.letra,
      e.anio
    FROM expedientes e 
    JOIN pagos_expedientes pe 
      ON e.id_expediente = pe.id_expediente
    JOIN empresas emp
      ON emp.id_empresa = e.id_empresa
    WHERE emp.id_usuario = ?
    AND e.notificar = 1
    AND pe.estado_de_pago_expediente = 'notificación'
    AND e.fecha_creacion_expediente >= STR_TO_DATE(CONCAT(?, '-03-01'), '%Y-%m-%d')
    AND e.fecha_creacion_expediente < STR_TO_DATE(CONCAT(? + 1, '-03-01'), '%Y-%m-%d');`;

    const current_year = new Date().getFullYear();

    const [respuestaPaginas] = await pool.query(consultaPaginas, [
      id_usuario,
      anio || current_year,
      anio || current_year,
    ]);

    const [respuesta] = await pool.query(consultaExpediente, [
      id_usuario,
      anio || current_year,
      anio || current_year,
      offset || 0,
    ]);

    const total_paginas = respuestaPaginas[0].total_paginas;

    const { anterior, posterior } = paginacion(offset, total_paginas);

    let data = {
      expedientes: respuesta,
      anterior,
      posterior,
    };

    return res.status(200).json(data);
  } catch (error) {
    console.log("Error al traer los expedientes: " + error);
    return res.status(500).json({
      message:
        "Ocurrio un error al traer los expedientes, intentelo nuevamente mas tarde",
    });
  }
};

//traer expedientes impagos
const traerExpedientesImpagos = async (req, res) => {
  const { id_usuario } = req.params;

  const { pagina, anio } = req.body;

  let offset = (pagina - 1) * 10;
  try {
    const consultaPaginas = `
    WITH expedientes_filtrados AS (
      SELECT 1
      FROM expedientes e
      JOIN pagos_expedientes pe 
      ON e.id_expediente = pe.id_expediente
      JOIN empresas emp
      ON emp.id_empresa = e.id_empresa
      WHERE emp.id_usuario=? 
      AND pe.estado_de_pago_expediente="impago"
      AND e.fecha_creacion_expediente >= STR_TO_DATE(CONCAT(?, '-03-01'), '%Y-%m-%d')
      AND e.fecha_creacion_expediente < STR_TO_DATE(CONCAT(? + 1, '-03-01'), '%Y-%m-%d')
      ) SELECT
      CEIL(COUNT(*) / 10) AS total_paginas
      FROM expedientes_filtrados`;

    const consulta = `SELECT
              e.id_expediente,
              e.numero_expediente,
              pe.id_pago_expediente,
              pe.monto_pago_expediente AS monto,
              pe.fecha_creacion_pago_expediente AS fecha_emision,
              pe.fecha_vencimiento_pago_expediente AS fecha_vencimiento,
              pe.estado_de_pago_expediente AS estado
          FROM expedientes e
          JOIN pagos_expedientes pe 
          ON e.id_expediente = pe.id_expediente
          JOIN empresas emp
          ON emp.id_empresa = e.id_empresa
          WHERE emp.id_usuario=? 
          AND pe.estado_de_pago_expediente="impago"
          AND e.fecha_creacion_expediente >= STR_TO_DATE(CONCAT(?, '-03-01'), '%Y-%m-%d')
          AND e.fecha_creacion_expediente < STR_TO_DATE(CONCAT(? + 1, '-03-01'), '%Y-%m-%d')
          LIMIT 10 OFFSET ?`;

    const current_year = new Date().getFullYear();

    const [respuestaPaginas] = await pool.query(consultaPaginas, [
      id_usuario,
      anio || current_year,
      anio || current_year,
    ]);

    const [respuesta] = await pool.query(consulta, [
      id_usuario,
      anio || current_year,
      anio || current_year,
      offset || 0,
    ]);

    const total_paginas = respuestaPaginas[0].total_paginas;

    const { anterior, posterior } = paginacion(offset, total_paginas);

    let data = {
      expedientes: respuesta,
      anterior,
      posterior,
    };

    return res.status(200).json(data);
  } catch (error) {
    console.log("Error al traer los expedientes impagos: " + error);
    return res.status(500).json({
      message:
        "Error al traer los expedientes impagos intentelo nuevamente mas tarde",
    });
  }
};

//traer expedientes pagados o en revision
const traerExpedientesPagados = async (req, res) => {
  const { id_usuario } = req.params;
  const { pagina, anio } = req.body;

  const paginaActual = Math.max(1, parseInt(pagina, 10) || 1);
  const limite = 10;
  const offset = (paginaActual - 1) * limite;
  const anioFiltro = Number(anio) || new Date().getFullYear();

  try {
    const condicionBase = `
      FROM expedientes e
      JOIN pagos_expedientes pe
        ON e.id_expediente = pe.id_expediente
      JOIN empresas emp
        ON emp.id_empresa = e.id_empresa
      WHERE emp.id_usuario = ?
        AND pe.estado_de_pago_expediente IN ('en revision', 'aprobado')
        AND e.fecha_creacion_expediente >= STR_TO_DATE(CONCAT(?, '-03-01'), '%Y-%m-%d')
        AND e.fecha_creacion_expediente < STR_TO_DATE(CONCAT(? + 1, '-03-01'), '%Y-%m-%d')
        AND pe.id_pago_expediente = (
          SELECT MAX(pe2.id_pago_expediente)
          FROM pagos_expedientes pe2
          WHERE pe2.id_expediente = e.id_expediente
            AND pe2.estado_de_pago_expediente IN ('en revision', 'aprobado')
        )
    `;

    const consultaPaginas = `
      SELECT CEIL(COUNT(DISTINCT e.id_expediente) / ?) AS total_paginas
      ${condicionBase}
    `;

    const consulta = `
      SELECT
        e.id_expediente,
        e.numero_expediente,
        e.codigo_expediente,
        e.letra,
        e.anio,
        pe.id_pago_expediente,
        pe.monto_pago_expediente AS monto,
        pe.estado_de_pago_expediente AS estado,
        pe.fecha_creacion_pago_expediente AS fecha_emision,
        pe.fecha_vencimiento_pago_expediente AS fecha_vencimiento
      ${condicionBase}
      ORDER BY pe.estado_de_pago_expediente = 'aprobado' DESC, pe.id_pago_expediente DESC
      LIMIT ? OFFSET ?
    `;

    const [respuestaPaginas] = await pool.query(consultaPaginas, [
      limite,
      id_usuario,
      anioFiltro,
      anioFiltro,
    ]);

    const [respuesta] = await pool.query(consulta, [
      id_usuario,
      anioFiltro,
      anioFiltro,
      limite,
      offset,
    ]);

    const total_paginas = Number(respuestaPaginas[0]?.total_paginas) || 0;
    const { anterior, posterior } = paginacion(offset, total_paginas);

    return res.status(200).json({
      expedientes: respuesta,
      anterior,
      posterior,
    });
  } catch (error) {
    console.log("Error al traer los expedientes pagados: " + error);
    return res.status(500).json({
      message:
        "Error al traer los expedientes pagados o en revision intentelo nuevamente mas tarde",
    });
  }
};

//traer expedientes rechazados
const traerExpedientesRechazados = async (req, res) => {
  const { id_usuario } = req.params;

  const { pagina, anio } = req.body;

  let offset = (pagina - 1) * 10;

  try {
    const consultaPaginas = `
    WITH expedientes_filtrados AS (
      SELECT 1
    FROM expedientes e
    JOIN pagos_expedientes pe 
    ON e.id_expediente = pe.id_expediente
    JOIN empresas emp
    ON emp.id_empresa = e.id_empresa
    WHERE emp.id_usuario = ? 
    AND pe.estado_de_pago_expediente = "rechazado"
    AND e.fecha_creacion_expediente >= STR_TO_DATE(CONCAT(?, '-03-01'), '%Y-%m-%d')
    AND e.fecha_creacion_expediente < STR_TO_DATE(CONCAT(? + 1, '-03-01'), '%Y-%m-%d')
      ) SELECT
      CEIL(COUNT(*) / 10) AS total_paginas
      FROM expedientes_filtrados`;

    const consulta = `SELECT 
    e.id_expediente,
    e.numero_expediente,
    pe.id_pago_expediente,
    pe.monto_pago_expediente AS monto,
    pe.fecha_creacion_pago_expediente AS fecha_emision,
    pe.fecha_vencimiento_pago_expediente AS fecha_vencimiento,
    pe.comentario_pago_expediente AS asunto
    FROM expedientes e
    JOIN pagos_expedientes pe 
    ON e.id_expediente = pe.id_expediente
    JOIN empresas emp
    ON emp.id_empresa = e.id_empresa
    WHERE emp.id_usuario = ? 
    AND pe.estado_de_pago_expediente = "rechazado"
    AND e.fecha_creacion_expediente >= STR_TO_DATE(CONCAT(?, '-03-01'), '%Y-%m-%d')
    AND e.fecha_creacion_expediente < STR_TO_DATE(CONCAT(? + 1, '-03-01'), '%Y-%m-%d')
    `;

    const current_year = new Date().getFullYear();

    const [respuestaPaginas] = await pool.query(consultaPaginas, [
      id_usuario,
      anio || current_year,
      anio || current_year,
    ]);

    const [respuesta] = await pool.query(consulta, [
      id_usuario,
      anio || current_year,
      anio || current_year,
      offset || 0,
    ]);

    const total_paginas = respuestaPaginas[0].total_paginas;

    const { anterior, posterior } = paginacion(offset, total_paginas);

    let data = {
      expedientes: respuesta,
      anterior,
      posterior,
    };

    return res.status(200).json(data);
  } catch (error) {
    console.log("Error al traer los expedientes rechazados: " + error);
    return res.status(500).json({
      message:
        "Error al intentar traer los expedientes rechazados intentalo de nuevo mas tarde",
    });
  }
};

// registrar pago de expediente
const registrarPagoExpediente = async (req, res) => {
  const connection = await pool.getConnection();

  try {
    const { id_expediente } = req.body;

    // ✅ Verificar archivo
    if (!req.file) {
      return res.status(400).json({ message: "Debe adjuntar un comprobante" });
    }

    if (!req.documentData) {
      return res
        .status(500)
        .json({ message: "No se encontraron los datos del archivo subido" });
    }

    const ruta = req.documentData.rutaBucket; // ruta interna en el bucket
    const nombre_archivo = req.documentData.fileName; // nombre limpio del archivo

    await connection.beginTransaction();

    // ✅ Primero verificamos si existe un pago impago para este expediente
    const [pago] = await connection.query(
      `SELECT id_pago_expediente 
       FROM pagos_expedientes 
       WHERE id_expediente = ? AND estado_de_pago_expediente = 'impago'`,
      [id_expediente]
    );

    if (pago.length === 0) {
      await connection.rollback();
      return res
        .status(400)
        .json({ message: "No existe un pago impago para este expediente" });
    }

    const id_pago = pago[0].id_pago_expediente;

    // ✅ Actualizar el registro en pagos_expedientes
    const updatePago = `
      UPDATE pagos_expedientes
      SET 
        link_comprobante_expediente = ?,
        estado_de_pago_expediente = 'en revision',
        nombre_comprobante = ?
      WHERE id_pago_expediente = ?
    `;

    await connection.query(updatePago, [ruta, nombre_archivo, id_pago]);

    await connection.commit();

    return res.json({
      message: "Comprobante cargado y pago puesto en revisión",
      id_pago,
      ruta,
    });
  } catch (error) {
    try {
      await connection.rollback();
    } catch (rollbackError) {
      console.log("Error al hacer rollback:", rollbackError);
    }
    return res.status(500).json({
      message: "Error al subir un comprobante, intentelo de nuevo mas tarde",
    });
  } finally {
    connection.release();
  }
};

//registrar nuevo pago, otro documento asociado al expediente
const registrarNuevoPagoExpediente = async (req, res) => {
  const connection = await pool.getConnection();

  try {
    const { id_expediente } = req.params;

    // Verificar archivo
    if (!req.file) {
      return res.status(400).json({ message: "Debe adjuntar un comprobante" });
    }

    if (!req.documentData?.rutaBucket) {
      return res
        .status(500)
        .json({ message: "No se encontraron los datos del archivo subido" });
    }

    const linkComprobante = req.documentData.rutaBucket;
    const nombreComprobante = req.documentData.fileName || req.file.originalname;

    await connection.beginTransaction();

    // Buscar el registro existente del expediente (prioriza el rechazado, sino el último)
    const [pagosExistentes] = await connection.query(
      `SELECT id_pago_expediente, link_comprobante_expediente, nombre_comprobante
       FROM pagos_expedientes
       WHERE id_expediente = ?
       ORDER BY (estado_de_pago_expediente = 'rechazado') DESC, id_pago_expediente DESC
       LIMIT 1`,
      [id_expediente]
    );

    // Si no existe registro previo, se inserta el primero
    if (pagosExistentes.length === 0) {
      const nuevoPagoQuery = `
        INSERT INTO pagos_expedientes (
          id_expediente,
          monto_pago_expediente,
          fecha_creacion_pago_expediente,
          fecha_vencimiento_pago_expediente,
          estado_de_pago_expediente,
          link_comprobante_expediente,
          nombre_comprobante
        )
        VALUES (?, 0, NOW(), DATE_ADD(NOW(), INTERVAL 30 DAY), 'en revision', ?, ?)
      `;

      const [result] = await connection.query(nuevoPagoQuery, [
        id_expediente,
        linkComprobante,
        nombreComprobante,
      ]);

      await connection.commit();

      return res.status(201).json({
        message: "Pago registrado y puesto en revisión",
        id_pago: result.insertId,
        linkComprobante,
        links: [linkComprobante],
      });
    }

    // Si ya existe el registro, agregar el nuevo link al mismo registro sin borrar el anterior
    const pagoActual = pagosExistentes[0];
    const linksActuales = pagoActual.link_comprobante_expediente
      ? pagoActual.link_comprobante_expediente
        .split("|")
        .map((item) => item.trim())
        .filter(Boolean)
      : [];

    if (!linksActuales.includes(linkComprobante)) {
      linksActuales.push(linkComprobante);
    }

    const linksCombinados = linksActuales.join("|");

    const nombresActuales = pagoActual.nombre_comprobante
      ? pagoActual.nombre_comprobante
        .split("|")
        .map((item) => item.trim())
        .filter(Boolean)
      : [];

    if (!nombresActuales.includes(nombreComprobante)) {
      nombresActuales.push(nombreComprobante);
    }

    const nombresCombinados = nombresActuales.join("|");

    const actualizarPagoQuery = `
      UPDATE pagos_expedientes
      SET
        link_comprobante_expediente = ?,
        nombre_comprobante = ?,
        estado_de_pago_expediente = 'en revision'
      WHERE id_pago_expediente = ?
    `;

    await connection.query(actualizarPagoQuery, [
      linksCombinados,
      nombresCombinados,
      pagoActual.id_pago_expediente,
    ]);

    await connection.commit();

    return res.status(200).json({
      message: "Comprobante agregado al pago y puesto en revisión",
      id_pago: pagoActual.id_pago_expediente,
      linkComprobante,
      link_comprobante_expediente: linksCombinados,
      links: linksActuales,
    });
  } catch (error) {
    try {
      await connection.rollback();
    } catch (rollbackError) {
      console.log("Error al hacer rollback:", rollbackError);
    }
    console.log("Error al registrar nuevo pago:", error);
    return res
      .status(500)
      .json({ message: "Error en el servidor, intentelo de nuevo mas tarde" });
  } finally {
    connection.release();
  }
};

module.exports = {
  get_mostrar_expedientes,
  get_anios,
  traerExpedientes,
  traerExpedientesImpagos,
  traerExpedientesPagados,
  traerExpedientesRechazados,
  registrarPagoExpediente,
  registrarNuevoPagoExpediente,
};
