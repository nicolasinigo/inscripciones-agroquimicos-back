const pool = require("../../../config/db");

const getInfoDocumento = async (req, res) => {
  const { id_documento } = req.params;

  try {
    //Falta probar el monto
    const consulta = `SELECT
    d.nombre_documento,
    COALESCE(e.nombre_empresa, ase.nombre_y_apellido_asesor) AS nombre_empresa,
    COALESCE(e.id_usuario,ase.id_usuario) AS id_usuario,
    DATE_FORMAT(me.fecha_creacion_movimiento_empleado, '%d/%m/%Y %H:%i') AS fecha_creacion, 
    d.estado_revision_documento,
    (
    SELECT 
        count(*) AS veces
    FROM movimientos_empleados me
    JOIN documentos d ON me.id_entidad = d.id_documento  
    WHERE accion_realizada = "documento-rechazado" 
    AND id_documento = ?
    ) AS cantidad_rechazos,
    (    SELECT 
        d.comentario_documento AS ultimo_comentario 
    FROM movimientos_empleados me
    JOIN documentos d ON me.id_entidad = d.id_documento
    WHERE accion_realizada = "documento-rechazado" 
    AND id_documento = ?
    LIMIT 1
    ) AS ultimo_comentario
    FROM movimientos_empleados me
    JOIN documentos d ON d.id_documento = me.id_entidad
    JOIN autorizaciones a ON a.id_autorizacion= d.id_autorizacion
    LEFT JOIN empresas e ON e.id_empresa = a.id_empresa
	LEFT JOIN asesores ase ON ase.id_asesor = a.id_asesor 
    WHERE d.id_documento = ?
    LIMIT 1;`;

    const [rows] = await pool.query(consulta, [
      id_documento,
      id_documento,
      id_documento,
    ]);

    return res.status(200).json(rows[0]);
  } catch (error) {
    console.log(
      "Error al traer la info de un documento por movmiento: " + error
    );
    return (
      res.status(500),
      json({
        message:
          "Error al traer la info de un documento por movimientos, intentelo de nuevo mas tarde",
      })
    );
  }
};

const getInfoComprobante = async (req, res) => {
  const { id_comprobante } = req.params;

  try {
    const consulta = `SELECT
    d.nombre_documento,
    COALESCE(e.nombre_empresa, ase.nombre_y_apellido_asesor) AS nombre_entidad,
    COALESCE(e.id_usuario, ase.id_usuario) AS id_usuario,
    p.monto_pago,
    d.id_pago,
    DATE_FORMAT(me.fecha_creacion_movimiento_empleado, '%d/%m/%Y %H:%i') AS fecha_creacion, 
    d.estado_revision_documento,

    (
        SELECT count(*)
        FROM movimientos_empleados me2
        JOIN documentos d2 ON me2.id_entidad = d2.id_documento  
        WHERE me2.accion_realizada = "comprobante-rechazado" 
        AND d2.id_documento = ?
    ) AS cantidad_rechazos,

    (
        SELECT d2.comentario_documento
        FROM movimientos_empleados me3
        JOIN documentos d2 ON me3.id_entidad = d2.id_documento
        WHERE me3.accion_realizada = "comprobante-rechazado" 
        AND d2.id_documento = ?
        ORDER BY me3.fecha_creacion_movimiento_empleado DESC
        LIMIT 1
    ) AS ultimo_comentario

FROM movimientos_empleados me
JOIN documentos d ON d.id_documento = me.id_entidad
JOIN autorizaciones a ON a.id_autorizacion = d.id_autorizacion

LEFT JOIN empresas e ON e.id_empresa = a.id_empresa
LEFT JOIN asesores ase ON ase.id_asesor = a.id_asesor

LEFT JOIN pagos p 
    ON p.id_usuario = COALESCE(e.id_usuario, ase.id_usuario)

WHERE d.id_documento = ?
    LIMIT 1`;

    const [rows] = await pool.query(consulta, [
      id_comprobante,
      id_comprobante,
      id_comprobante,
    ]);

    return res.status(200).json(rows[0]);
  } catch (error) {
    console.log(
      "Error al traer la info de un documento por movmiento: " + error
    );
    return (
      res.status(500),
      json({
        message:
          "Error al traer la info de un documento por movimientos, intentelo de nuevo mas tarde",
      })
    );
  }
};

const getInfoUsuario = async (req, res) => {
  const { id_usuario } = req.params;

  try {
    const consulta = `SELECT
    email_usuario,
    nombre_usuario,
    estado_usuario
    FROM usuarios
    WHERE id_usuario = ?`;

    const [rows] = await pool.query(consulta, [id_usuario]);

    if (rows.length === 0) {
      return res
        .status(404)
        .json({ message: "No se encontro el usuario o esta eliminado" });
    }

    return res.status(200).json(rows[0]);
  } catch (error) {
    console.log(
      "Error al traer la info de un usuario por movimiento: " + error
    );
    return res.status(500).json({
      message:
        "Error al traer la info de un usuario por movimiento, intentelo de nuevo mas tarde",
    });
  }
};

const getInfoCurso = async (req, res) => {
  const { id_curso } = req.params;

  try {
    const consulta = `SELECT
    id_curso,
    nombre_curso,
    link_imagen_curso,
    descripcion_curso,
    duracion_curso,
    modalidad_curso,
    DATE_FORMAT(fecha_inicio_curso, '%Y-%m-%d') AS fecha_inicio_curso,
    estado_curso
    FROM cursos
    WHERE id_curso = ?
    `;
    const [rows] = await pool.query(consulta, [id_curso]);

    if (rows.length === 0) {
      return res
        .status(404)
        .json({ message: "No se encontro el curso que intenta buscar" });
    }

    return res.status(200).json(rows[0]);
  } catch (error) {
    console.log("Error al traer la info de un curso por movimiento: " + error);
    return res.status(500).json({
      message:
        "Error la traer la info de un curso por movimiento, intentalo de nuevo mas tarde",
    });
  }
};

const getInfoPago = async (req, res) => {
  const { id_pago } = req.params;

  try {
    const consultaInfo = `SELECT
    COALESCE(e.nombre_empresa, a.nombre_y_apellido_asesor) AS entidad,
    u.nombre_usuario,
    p.monto_pago,
    DATE_FORMAT(p.fecha_creacion_pago, '%d/%m/%Y') AS fecha_creacion,
    p.estado_de_pago,
    p.estado_pago,
    p.motivo_cambio_pago
    FROM pagos p 
    LEFT JOIN usuarios u ON u.id_usuario = p.id_usuario
    LEFT JOIN empresas e ON e.id_usuario = p.id_usuario
    LEFT JOIN asesores a ON a.id_usuario = p.id_usuario
    WHERE p.id_pago = ?`;

    const consultaComprobantes = `SELECT 
    doc.id_documento,    
    doc.nombre_documento,
    doc.estado_revision_documento,
    doc.id_pago,
    (
      SELECT count(*)
      FROM movimientos_empleados me
      JOIN documentos d ON me.id_entidad = d.id_documento  
      WHERE accion_realizada = "comprobante-rechazado" 
      AND d.id_documento = doc.id_documento
    ) AS cantidad_rechazos,
    (   
      SELECT 
      d.comentario_documento AS ultimo_comentario
      FROM movimientos_empleados me
      JOIN documentos d ON me.id_entidad = d.id_documento
      WHERE accion_realizada = "comprobante-rechazado" 
      AND id_documento = doc.id_documento
      LIMIT 1
    ) AS ultimo_comentario
    FROM documentos doc WHERE id_pago = ?`;

    const [rowInfo] = await pool.query(consultaInfo, [id_pago]);

    const [rowComprobantes] = await pool.query(consultaComprobantes, [id_pago]);

    if (rowInfo.length === 0) {
      return res
        .status(404)
        .json({ message: "No se encontro informacion del pago" });
    }

    const data = {
      ...rowInfo[0],
      comprobantes: rowComprobantes,
    };

    return res.status(200).json(data);
  } catch (error) {
    console.log("Error al traer la info de un pago por movimiento: " + error);
    return res.status(500).json({
      message:
        "Error al traer la info de un pago por movimiento, intentelado de nuevo mas tarde",
    });
  }
};

const getInfoComprobanteMulta = async (req, res) => {
  const { id_comprobante } = req.params;

  try {
    const consulta = `SELECT
    -- empresa
    e.nombre_empresa,
    -- expediente
    exp.numero_expediente,
    exp.codigo_expediente,
    exp.letra,
    exp.anio,
    exp.fecha_emision,
    exp.estado_notificacion,
    exp.asunto,
    exp.estado_expediente,
    -- comprobante
    pe.nombre_comprobante,
    pe.monto_pago_expediente,
    pe.fecha_vencimiento_pago_expediente,
    pe.estado_de_pago_expediente,
    pe.link_comprobante_expediente,
    pe.comentario_pago_expediente
    FROM pagos_expedientes pe
    JOIN expedientes exp ON pe.id_expediente = exp.id_expediente
    JOIN empresas e ON e.id_empresa = exp.id_empresa
    WHERE pe.id_pago_expediente = ?`;

    const [rows] = await pool.query(consulta, id_comprobante);

    if (rows.length === 0) {
      return res.status(404).json({
        message: "No se encontro informacion de ese comprobante de multa",
      });
    }

    return res.status(200).json(rows[0]);
  } catch (error) {
    console.log("Error al traer la info de un comprobante de multa: " + error);
    return res.status(500).json({
      message:
        "Error al traer la info de un comprobante de multa, inentelo de nuevo mas tarde",
    });
  }
};

const getInfoMulta = async (req, res) => {
  const { id_multa } = req.params;

  try {
    const consultaInfo = `SELECT
    -- empresa
    e.nombre_empresa,
    -- multa
    ex.numero_expediente,
    ex.codigo_expediente,
    ex.letra,
    ex.anio,
    ex.fecha_emision,
    ex.estado_notificacion,
    ex.asunto,
    ex.notificar,
    ex.estado_expediente
    FROM expedientes ex 
    JOIN empresas e ON ex.id_empresa = e.id_empresa
    WHERE ex.id_expediente = ?
    `;

    const consultaComprobantes = `SELECT
    pex.id_pago_expediente,
    pex.nombre_comprobante,
    pex.monto_pago_expediente,
    pex.fecha_vencimiento_pago_expediente,
    pex.estado_de_pago_expediente,
    pex.link_comprobante_expediente,
    pex.comentario_pago_expediente,
    (
    SELECT count(*)
    FROM movimientos_empleados me
    JOIN pagos_expedientes pe ON pe.id_pago_expediente = me.id_entidad
    WHERE me.tipo_entidad = "comprobante_multa"
    AND me.id_entidad = pex.id_pago_expediente
    AND me.accion_realizada = "comprobante-rechazado"
    ) AS cantidad_rechazos,
    (
    SELECT 
    pe.comentario_pago_expediente AS ultimo_comentario
    FROM movimientos_empleados me
    JOIN pagos_expedientes pe ON pe.id_pago_expediente = me.id_entidad
    WHERE me.tipo_entidad = "comprobante_multa"
    AND pe.id_pago_expediente = pex.id_pago_expediente
    LIMIT 1
    ) AS ultimo_comentario
    FROM pagos_expedientes pex WHERE id_pago_expediente = ?
    `;

    const [rowsInfo] = await pool.query(consultaInfo, [id_multa]);

    const [rowsComprobantes] = await pool.query(consultaComprobantes, [
      id_multa,
    ]);

    if (rowsInfo.length === 0) {
      return res
        .status(404)
        .json({ message: "No se encontro informacion de la multa" });
    }

    const data = {
      ...rowsInfo[0],
      comprobantes: rowsComprobantes,
    };

    return res.status(200).json(data);
  } catch (error) {
    console.log("Error al traer la info de una multa: " + error);
    return res.status(500).json({
      message:
        "Error al traer la info de una multa, intentelo de nuevo mas tarde",
    });
  }
};

module.exports = {
  getInfoDocumento,
  getInfoComprobante,
  getInfoUsuario,
  getInfoCurso,
  getInfoPago,
  getInfoComprobanteMulta,
  getInfoMulta,
};
