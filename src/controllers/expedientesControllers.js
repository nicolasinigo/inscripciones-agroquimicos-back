const pool = require("../config/db");
const { paginacion } = require("../utils/paginacion/paginacion");

//Traer los años y meses disponibles de expedientes por tipo y sub tipo
const getAnioYMes = async (req, res) => {
  let { tipo, subtipo } = req.body;

  if (!tipo) {
    tipo = "pagos";
  }

  if (!subtipo) {
    subtipo = "en revision";
  }

  try {
    let consulta = `SELECT 
        anio,
        JSON_ARRAYAGG(mes) AS meses
    FROM (
    SELECT DISTINCT
        YEAR(e.fecha_creacion_expediente) AS anio,
        MONTH(e.fecha_creacion_expediente) AS mes
    FROM expedientes e
    JOIN empresas emp ON e.id_empresa = emp.id_empresa
    JOIN pagos_expedientes pe 
    ON pe.id_expediente = e.id_expediente`;

    if (tipo === "pagos") {
      consulta =
        consulta +
        `  AND pe.estado_de_pago_expediente NOT IN ("inicio", "notificación")
    -- 👇 condición para traer el expediente
    WHERE EXISTS (
    SELECT 1
    FROM pagos_expedientes pe2
    WHERE pe2.id_expediente = e.id_expediente
    AND pe2.estado_de_pago_expediente = ?)`;
    } else if (tipo === "sin pagos") {
      consulta =
        consulta +
        `  AND pe.estado_de_pago_expediente = ?
      WHERE NOT EXISTS (
	    SELECT 1
	    FROM pagos_expedientes pe2
	    WHERE pe2.id_expediente = e.id_expediente
      AND pe2.estado_de_pago_expediente NOT IN ("inicio", "notificación"))`;
    }

    consulta =
      consulta +
      `    ) t
    GROUP BY anio
    ORDER BY anio DESC`;

    const [rows] = await pool.query(consulta, [subtipo]);

    return res.status(200).json(rows);
  } catch (error) {
    console.log(
      "Error al traer el año y mes de expedientes por tipo y sub tipo: " + error
    );
    return res.status(500).json({
      message: "Error al traer los años y meses, intentelo de nuevo mas tarde",
    });
  }
};

const getAnioYMes2 = async (req, res) => {
  try {
    let consulta = `SELECT 
        anio,
        JSON_ARRAYAGG(mes) AS meses
    FROM (
    SELECT DISTINCT
        YEAR(e.fecha_creacion_expediente) AS anio,
        MONTH(e.fecha_creacion_expediente) AS mes
    FROM expedientes e
    JOIN empresas emp ON e.id_empresa = emp.id_empresa
    JOIN pagos_expedientes pe 
    ON pe.id_expediente = e.id_expediente`;

    consulta =
      consulta +
      `    ) t
    GROUP BY anio
    ORDER BY anio DESC`;

    const [rows] = await pool.query(consulta);

    return res.status(200).json(rows);
  } catch (error) {
    console.log(
      "Error al traer el año y mes de expedientes por tipo y sub tipo: " + error
    );
    return res.status(500).json({
      message: "Error al traer los años y meses, intentelo de nuevo mas tarde",
    });
  }
};

const getAllExpedientes2 = async (req, res) => {
  let { pagina, anio, mes, nombre } = req.body;

  if (!anio) {
    anio = new Date().getFullYear();
  }

  if (!mes) {
    mes = new Date().getMonth() + 1; // Los meses en JavaScript son base 0, por lo que se suma 1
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

    AND e.fecha_creacion_expediente >= STR_TO_DATE(CONCAT(?, '-03-01'), '%Y-%m-%d')
    AND e.fecha_creacion_expediente <  STR_TO_DATE(CONCAT(? + 1, '-03-01'), '%Y-%m-%d')`;

    let consulta = `SELECT 
    e.id_expediente,
    e.id_empresa,
    e.numero_expediente,
    emp.nombre_empresa,
    DATE_FORMAT(
    CONVERT_TZ(e.fecha_creacion_expediente, '+00:00', '-03:00'),
    '%d/%m/%Y') AS fecha_creacion_expediente,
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
    JOIN pagos_expedientes pe ON pe.id_expediente = e.id_expediente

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

    const [rows2] = await pool.query(consultaPaginas, datos2);

    const [rows] = await pool.query(consulta, datos);

    const total_paginas = rows2[0].total_paginas;

    const { anterior, posterior } = paginacion(offset, total_paginas);

    let data = {
      expedientes: rows,
      anterior,
      posterior,
      anio,
      mes,
    };

    return res.status(200).json(data);
  } catch (error) {
    console.log("Error al traer los expedientes en administracion: " + error);
    return res.status(500).json({ message: "Error al traer los expedientes " });
  }
};

//traer todos los expedientes
const getAllExpedientes = async (req, res) => {
  let { pagina } = req.body;

  let offset = (pagina - 1) * 10;

  try {
    const consultaPaginas = `
    SELECT CEIL(COUNT(*) / 10) as total_paginas 
    FROM (
    SELECT 1
    FROM expedientes e
    JOIN empresas emp ON e.id_empresa = emp.id_empresa
    LEFT JOIN pagos_expedientes pe ON pe.id_expediente = e.id_expediente
    GROUP BY e.id_expediente
    ORDER BY e.fecha_emision DESC
    ) AS expedientes;
    `;

    const consulta = `
    SELECT 
      e.id_expediente,
      e.id_empresa,
      e.numero_expediente,
      emp.nombre_empresa,
      e.fecha_emision,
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
    LEFT JOIN pagos_expedientes pe ON pe.id_expediente = e.id_expediente
    GROUP BY e.id_expediente
    ORDER BY e.id_expediente DESC
    LIMIT 10 OFFSET ?
    `;

    const [respuesta] = await pool.query(consulta, [offset || 0]);

    const [resPaginas] = await pool.query(consultaPaginas);

    const total_paginas = resPaginas[0].total_paginas;

    const { anterior, posterior } = paginacion(offset, total_paginas);

    let data = {
      expedientes: respuesta,
      anterior,
      posterior,
    };

    if (respuesta.length === 0) {
      return res.status(404).json({
        message: "No hay expedientes para mostrar",
      });
    }

    return res.status(200).json(data);
  } catch (error) {
    return res.status(500).json({
      message: "Error al traer los expedientes",
    });
  }
};

//traer todos los expedientes en estado 'impagos'
const getExpedientesImpagos = async (req, res) => {
  try {
    const consulta = `SELECT 
      e.id_expediente, 
      emp.nombre_empresa,
      e.fecha_emision, 
      pe.monto_pago_expediente, 
      pe.estado_de_pago_expediente, 
      e.estado_notificacion
    FROM expedientes e
    JOIN pagos_expedientes pe ON pe.id_expediente = e.id_expediente
    JOIN empresas emp ON e.id_empresa = emp.id_empresa
    WHERE pe.estado_de_pago_expediente = 'impago' and e.estado_notificacion = 'notificado' `;

    const [respuesta] = await pool.query(consulta);

    if (respuesta.length === 0) {
      return res
        .status(404)
        .json({ message: "No se encontraron expedientes impagos" });
    }

    return res.status(200).json(respuesta);
  } catch (error) {
    console.log("Error al traer los expedientes impagos: " + error);
    return res.status(500).json({
      message:
        "Error al traer los expedientes impagos, intentelo de nuevo mas tarde",
    });
  }
};

//traer la informacion de un expediente en particular y de el usuario que lo creo
const getInfoExpediente = async (req, res) => {
  try {
    const { id } = req.params;

    const consulta = `SELECT 
    e.id_expediente,
    emp.nombre_empresa,
    emp.tipo_empresa,
    emp.subtipo_empresa,
    u.nombre_usuario,
    e.numero_expediente,
    e.codigo_expediente,
    e.letra,
    e.anio,
    e.fecha_emision,
    e.estado_notificacion,
    pe.fecha_vencimiento_pago_expediente,
    pe.monto_pago_expediente,
    pe.estado_de_pago_expediente,
    pe.id_pago_expediente,
    pe.comentario_pago_expediente,
    u.nombre_usuario,
    u.email_usuario
FROM expedientes e
JOIN usuarios u ON e.id_empleado = u.id_usuario
JOIN empresas emp ON e.id_empresa = emp.id_empresa
LEFT JOIN pagos_expedientes pe ON pe.id_expediente = e.id_expediente
WHERE e.id_expediente = ?
;`;

    const [respuesta] = await pool.query(consulta, [id]);

    if (respuesta.length === 0) {
      return res
        .status(404)
        .json({ message: "No se encontro informacion de este expediente" });
    }

    return res.status(200).json(respuesta);
  } catch (error) {
    console.log("Error al traer la informacion de un expediente: " + error);
    return res
      .status(500)
      .json({ message: "Error al traer la informacion del expediente" });
  }
};

//cambiar estado de pago de un expediente
const estadoPagoExpediente = async (req, res) => {
  const connection = await pool.getConnection();

  try {
    const { id_pago_expediente } = req.params;
    const { estado, comentario, id_empleado } = req.body;

    let accion_realizada = "";
    let estado_pago_expediente = 0;

    if (estado === "impago") {
      estado_pago_expediente = 1;
    }
    if (estado === "aprobado") {
      accion_realizada = "Comprobante-aprobado";
    }
    if (estado === "rechazado") {
      accion_realizada = "Comprobante-rechazado";
    }

    await connection.beginTransaction();

    let consulta = `UPDATE pagos_expedientes
    SET estado_de_pago_expediente = ?,
    comentario_pago_expediente = ?`;

    const params = [estado, comentario || "sin comentario"];

    if (estado === "aprobado") {
      consulta += `,
    fecha_de_aprobacion = NOW()`;
    } else {
      consulta += `,
    fecha_de_aprobacion = NULL`;
    }

    if (estado === "impago") {
      consulta += `,
    estado_pago_expediente = ?`;
      params.push(estado_pago_expediente);
    }

    consulta += ` WHERE id_pago_expediente = ?`;
    params.push(id_pago_expediente);

    const [respuesta] = await connection.query(consulta, params);

    if (respuesta.affectedRows === 0) {
      await connection.rollback();
      return res
        .status(400)
        .json({ message: "Error al actualizar el estado del expediente" });
    }

    const consultaMovimiento = `INSERT INTO movimientos_empleados (
    id_empleado,
    tipo_entidad,
    accion_realizada,
    id_entidad
    ) VALUES (?,?,?,?)`;

    const [resMovimiento] = await connection.query(consultaMovimiento, [
      id_empleado,
      "comprobante_multa",
      accion_realizada,
      id_pago_expediente,
    ]);

    if (resMovimiento.affectedRows === 0) {
      await connection.rollback();
      return res.status(401).json({
        message: "Error al crear el movimiento de tipo comprobante multa",
      });
    }

    await connection.commit();

    return res
      .status(200)
      .json({ message: "Estado del expediente actualizado" });
  } catch (error) {
    try {
      await connection.rollback();
    } catch (rollbackError) {
      console.log("Error al hacer rollback: " + rollbackError);
    }
    console.log(
      "Error al cambiar el estado de pago de un expediente: " + error
    );
    return res.status(500).json({
      message:
        "Error al cambiar el estado del expediente, intenelo de nuevo mas tarde",
    });
  } finally {
    connection.release();
  }
};

//cambiar estado de notificacion de expediente
const estadoNotoficacionExpediente = async (req, res) => {
  try {
    const { id_expediente } = req.params;
    const { estado_notificacion, numero_expediente, id_usuario } = req.body;

    //con¿mprobanmos q el nuevo estado no es igual al actual para evitar movimientos innecesarios
    const [estadoActual] = await pool.query(
      "SELECT estado_notificacion FROM expedientes WHERE id_expediente = ?",
      [id_expediente]
    );
    if (estadoActual[0].estado_notificacion === estado_notificacion) {
      return res
        .status(200)
        .json({ message: "Estado de notificación actualizado" });
    }

    //actualizamos el estado de notificacion del expediente
    const consulta = `UPDATE expedientes 
    SET estado_notificacion = ?
    WHERE id_expediente = ?`;

    const [respuesta] = await pool.query(consulta, [
      estado_notificacion,
      id_expediente,
    ]);

    if (respuesta.affectedRows === 0) {
      return res
        .status(400)
        .json({ message: "Error al actualizar el estado del expediente" });
    }

    // registrar movimiento del cambio de estado de notificacion
    const movimientoConsulta = `INSERT INTO movimientos_empleados (
      id_empleado,
      tipo_entidad,
      id_entidad,
      accion_realizada
    ) VALUES (?,?,?,?)`;

    await pool.query(movimientoConsulta, [
      id_usuario,
      "multa",
      id_expediente,
      `Cambio de estado de notificación del expediente N° ${numero_expediente} a ${estado_notificacion}`,
    ]);

    return res
      .status(200)
      .json({ message: "Estado de notificación actualizado" });
  } catch (error) {
    console.log("Error al notificar el expediente: " + error);
    return res.status(500).json({
      message:
        "Error al cambiar el estado del expediente, intenelo de nuevo mas tarde",
    });
  }
};
//cambiar monto de pago de expediente
const cambiarMontoPagoExpediente = async (req, res) => {
  try {
    const { id_expediente } = req.params;
    const { monto_pago_expediente, id_usuario, numero_expediente } = req.body;

    //conmprobanmos q el nuevo monto no es igual al actual para evitar movimientos innecesarios
    const [montoActual] = await pool.query(
      "SELECT monto_pago_expediente FROM pagos_expedientes WHERE id_expediente = ?",
      [id_expediente]
    );

    if (
      Math.floor(montoActual[0].monto_pago_expediente) ===
      Math.floor(monto_pago_expediente)
    ) {
      return res
        .status(200)
        .json({ message: "Monto del expediente actualizado" });
    }

    //actualizamos el monto del pago del expediente
    const consulta = `UPDATE pagos_expedientes 
    SET monto_pago_expediente = ?
    WHERE id_expediente = ?`;

    const [respuesta] = await pool.query(consulta, [
      monto_pago_expediente,
      id_expediente,
    ]);
    if (respuesta.affectedRows === 0) {
      return res
        .status(400)
        .json({ message: "Error al actualizar el monto del expediente" });
    }

    // registrar movimiento del cambio de monto
    const movimientoConsulta = `INSERT INTO movimientos_empleados (
      id_empleado,
      tipo_entidad,
      id_entidad,
      accion_realizada
    ) VALUES (?,?,?,?)`;

    await pool.query(movimientoConsulta, [
      id_usuario,
      "multa",
      id_expediente,
      `Cambio de monto del expediente N° ${numero_expediente} a $${monto_pago_expediente}`,
    ]);

    return res
      .status(200)
      .json({ message: "Monto del expediente actualizado" });
  } catch (error) {
    console.log(
      "Error al cambiar el monto de un pago de un expediente: " + error
    );
    return res.status(500).json({
      message:
        "Error al cambiar el monto del expediente, intenelo de nuevo mas tarde",
    });
  }
};

//notificar expediente
const notificarExpediente = async (req, res) => {
  try {
    const { id_expediente } = req.params;
    const { notificar, id_empleado } = req.body;

    const consulta = `UPDATE expedientes 
    SET notificar = ?
    WHERE id_expediente = ?`;

    const [respuesta] = await pool.query(consulta, [notificar, id_expediente]);

    if (respuesta.affectedRows === 0) {
      return res
        .status(400)
        .json({ message: "Error al actualizar el estado del expediente" });
    }

    const constultaNotificacion = `UPDATE pagos_expedientes 
    SET estado_de_pago_expediente = 'notificación'
    WHERE id_expediente = ?`;

    await pool.query(constultaNotificacion, [id_expediente]);

    const consultaMovimiento = `INSERT INTO movimientos_empleados(
    id_empleado,
    tipo_entidad,
    accion_realizada,
    id_entidad
    ) VALUES (?,?,?,?)`;

    let accion;

    if (notificar === 0) {
      accion = "cancelacion de la notificacion";
    } else if (notificar === 1) {
      accion = "multa notificada";
    }

    await pool.query(consultaMovimiento, [
      id_empleado,
      "multa",
      accion,
      id_expediente,
    ]);

    return res
      .status(200)
      .json({ message: "Estado de notificación actualizado" });
  } catch (error) {
    console.log("Error al notificar un expediente: " + error);
    return res.status(500).json({
      message:
        "Error al cambiar el estado del expediente, intenelo de nuevo mas tarde",
    });
  }
};

//traer todos los expedientes de una empresa
const traerTodosExpedientesEmpresa = async (req, res) => {
  try {
    const { id_empresa } = req.params;

    const consulta = `SELECT *
FROM (
    SELECT 
        e.id_expediente,
        e.numero_expediente,
        e.codigo_expediente,
        e.letra,
        e.anio,
        e.fecha_emision,
        e.estado_notificacion,
        u.nombre_usuario,
        me.fecha_creacion_movimiento_empleado,
        ROW_NUMBER() OVER (
            PARTITION BY e.id_expediente
            ORDER BY me.fecha_creacion_movimiento_empleado DESC
        ) AS rn
    FROM expedientes e
    LEFT JOIN movimientos_empleados me
        ON me.id_entidad = e.id_expediente
        AND me.tipo_entidad = 'multa'
    LEFT JOIN usuarios u 
        ON u.id_usuario = me.id_empleado
    WHERE e.id_empresa = ?
) t
WHERE rn = 1 OR rn IS NULL;`;
    const [respuesta] = await pool.query(consulta, [id_empresa]);

    // if (respuesta.length === 0) {
    //   return res.status(404).json({
    //     message: "No se encontraron expedientes asociados a esta empresa",
    //   });
    // }

    return res.status(200).json(respuesta);
  } catch (error) {
    console.log(
      "Error al traer todos los expedientes de una empresa: " + error
    );
    return res.status(500).json({
      message:
        "Ocurrio un error al traer los expedientes de la empresa, intentelo nuevamente mas tarde",
    });
  }
};

//crear un nuevo expediente
const createExpediente = async (req, res) => {
  try {
    const { id_empresa } = req.params;
    const {
      id_usuario,
      numero_expediente,
      codigo_expediente,
      letra,
      anio,
      fecha_emision,
      estado_notificacion,
      asunto,
      monto,
    } = req.body;

    // CALCULAR FECHA DE VENCIMIENTO = fecha_emision + 1 mes
    const fechaEmisionDate = new Date(fecha_emision);
    const fechaVencimiento = new Date(fechaEmisionDate);
    fechaVencimiento.setMonth(fechaVencimiento.getMonth() + 1);

    const fechaVencimientoMySQL = fechaVencimiento.toISOString().slice(0, 10);

    // Insertar el nuevo expediente en la base de datos
    const consulta = `INSERT INTO expedientes (
      id_empleado, 
      id_empresa, 
      numero_expediente, 
      codigo_expediente, 
      letra, 
      anio, 
      fecha_emision, 
      estado_notificacion,  
      asunto
      ) VALUES (?,?,?,?,?,?,?,?,?)`;

    const [respuesta] = await pool.query(consulta, [
      id_usuario,
      id_empresa,
      numero_expediente,
      codigo_expediente,
      letra,
      anio,
      fecha_emision,
      estado_notificacion,
      asunto,
    ]);

    if (respuesta.affectedRows === 0) {
      return res.status(400).json({ message: "Error al crear el expediente" });
    }

    const id_expediente = respuesta.insertId;

    // Insertar el pago asociado al expediente
    const pagoConsulta = `INSERT INTO pagos_expedientes (
      id_expediente, 
      nombre_comprobante,
      monto_pago_expediente, 
      estado_de_pago_expediente,
      fecha_vencimiento_pago_expediente,
      link_comprobante_expediente,
      comentario_pago_expediente,
      estado_pago_expediente
      ) VALUES (?,?,?,?,?,?,?,?)`;

    const [respuestaPago] = await pool.query(pagoConsulta, [
      id_expediente,
      "sin comprobante",
      monto,
      "inicio",
      fechaVencimientoMySQL,
      null,
      "sin comentario",
      0
    ]);

    if (respuestaPago.affectedRows === 0) {
      return res
        .status(400)
        .json({ message: "Error al crear el pago del expediente" });
    }

    const id_pago_expediente = respuestaPago.insertId;

    const movimientoConsulta = `INSERT INTO movimientos_empleados (
      id_empleado,
      tipo_entidad,
      id_entidad,
      accion_realizada
    ) VALUES (?,?,?,?)`;

    await pool.query(movimientoConsulta, [
      id_usuario,
      "multa",
      id_expediente,
      `Creacion del expediente N° ${numero_expediente}-${letra}-${anio}`,
    ]);

    return res
      .status(201)
      .json({ message: "Expediente creado correctamente " });
  } catch (error) {
    console.log("Error al crear un expediente: " + error);
    return res.status(500).json({
      message: "Error al crear el expediente, intenelo de nuevo mas tarde",
    });
  }
};

//buscador de expedientes por nombre de empresa
const getBuscadorExpedientes = async (req, res) => {
  try {
    const { empresa } = req.query;

    if (!empresa) {
      return res.status(400).json({
        message: "Debe enviar el nombre de la empresa",
      });
    }

    const consulta = `
      SELECT 
        e.id_expediente,
        e.id_empresa,
        e.numero_expediente,
        emp.nombre_empresa,
        e.fecha_emision,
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
      LEFT JOIN pagos_expedientes pe ON pe.id_expediente = e.id_expediente
      WHERE emp.nombre_empresa LIKE ?
      GROUP BY e.id_expediente
      ORDER BY e.fecha_emision DESC
    `;

    const [rows] = await pool.query(consulta, [`%${empresa}%`]);

    return res.status(200).json(rows);
  } catch (error) {
    console.error(error);
    return res.status(500).json({
      message: "Error al buscar expedientes por empresa",
    });
  }
};

const handleActivacion = async (req, res) => {
  const { id_multa } = req.params;
  const { estado, accion, id_empleado } = req.body;
  try {
    const consulta = `UPDATE expedientes
    SET estado_expediente = ?
    WHERE id_expediente = ?`;

    const [rows] = await pool.query(consulta, [estado, id_multa]);

    if (rows.affectedRows === 0) {
      return res.status(400).json({ message: `Error al ${accion} la multa` });
    }

    const consultaMovmimiento = `INSERT INTO movimientos_empleados(
    id_empleado,
    tipo_entidad,
    accion_realizada,
    id_entidad
    ) VALUES(?,?,?,?)`;

    const [rowsMovimiento] = await pool.query(consultaMovmimiento, [
      id_empleado,
      "multa",
      `${accion}-multa`,
      id_multa,
    ]);

    if (rowsMovimiento.affectedRows === 0) {
      return res
        .status(404)
        .json({ message: "Error al crear el movimiento del empleado" });
    }

    let accion2;

    if (accion === "activar") {
      accion2 = "activada";
    } else if (accion === "desactivar") {
      accion2 = "desactivada";
    }

    return res.status(200).json({ message: `Multa ${accion2} con exito` });
  } catch (error) {
    console.log(`Error al ${accion} el expediente: ` + error);
    return res.status(500).json({
      message: `Error al ${accion} el expediente, intentelo de nuevo mas tarde`,
    });
  }
};

const editarExpediente = async (req, res) => {
  const { id_expediente } = req.params;
  const {
    letra,
    numero_expediente,
    codigo_expediente,
    anio,
    estado_notificacion,
    asunto,
    id_empleado,
  } = req.body;

  try {
    const consulta = `UPDATE expedientes SET
    letra = ?,
    numero_expediente = ?,
    codigo_expediente = ?,
    anio = ?,
    estado_notificacion = ?,
    asunto = ?
    WHERE id_expediente = ?
    `;

    const consultaMovimiento = `INSERT INTO movimientos_empleados(
    id_empleado,
    tipo_entidad,
    accion_realizada,
    id_entidad
    ) VALUES (?,?,?,?)
    `;

    const [rows] = await pool.query(consulta, [
      letra,
      numero_expediente,
      codigo_expediente,
      anio,
      estado_notificacion,
      asunto,
      id_expediente,
    ]);

    const [rowsMovimientos] = await pool.query(consultaMovimiento, [
      id_empleado,
      "multa",
      "editar-multa",
      id_expediente,
    ]);

    if (rows.affectedRows === 0) {
      return res.status(400).json({ message: "Error al editar el expediente" });
    }

    if (rowsMovimientos.affectedRows === 0) {
      return res
        .status(400)
        .json({ message: "Error al crear el movimiento del empleado" });
    }

    return res
      .status(200)
      .json({ message: "Expediente actualizado con exito" });
  } catch (error) {
    console.log("Error al editar el expediente, error: " + error);
    return res.status(500).json({
      message: "Error al editar el expediente, intentelo de nuevo mas tarde",
    });
  }
};

module.exports = {
  getAnioYMes,
  getAnioYMes2,
  getAllExpedientes,
  getExpedientesImpagos,
  getInfoExpediente,
  estadoPagoExpediente,
  estadoNotoficacionExpediente,
  cambiarMontoPagoExpediente,
  traerTodosExpedientesEmpresa,
  createExpediente,
  notificarExpediente,
  getBuscadorExpedientes,
  handleActivacion,
  editarExpediente,
  getAllExpedientes2,
};
