const pool = require("../config/db");
const { generarHash } = require("../utils/hashUtils");
const { paginacion } = require("../utils/paginacion/paginacion");

//Obtener los años disponibles para la busqueda
const getAños = async (req, res) => {
  const { tipo } = req.params;

  try {
    let consulta = `SELECT 
      anio,
      JSON_ARRAYAGG(mes) AS meses
    FROM (
    SELECT DISTINCT
    YEAR(u.fecha_creacion_usuario) AS anio,
    MONTH(u.fecha_creacion_usuario) AS mes
    FROM usuarios u `;

    if (tipo === "empresa") {
      consulta = consulta + ` JOIN empresas e ON u.id_usuario = e.id_usuario`;
    } else if (tipo === "asesor") {
      consulta = consulta + ` JOIN asesores a ON u.id_usuario = a.id_usuario`;
    } else if (tipo === "empleado") {
      consulta =
        consulta + ` WHERE rol_usuario = "empleados" AND estado_usuario = 1`;
    } else if (tipo === "administrador") {
      consulta =
        consulta +
        ` WHERE rol_usuario = "administrador" AND estado_usuario = 1`;
    }

    consulta =
      consulta +
      ` ) AS t
        GROUP BY anio`;

    const [rows] = await pool.query(consulta);

    return res.status(200).json(rows);
  } catch (error) {
    console.log("Error al traer los años disponibles en usuarios: " + error);
    return res
      .status(500)
      .json({ message: "Error al traer los años disponibles" });
  }
};

// Obtener usuarios empresa
const getUsuariosEmpresa = async (req, res) => {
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
    SELECT 
      CEIL(COUNT(*) / 10) AS total_paginas
    FROM usuarios u
    JOIN empresas e ON u.id_usuario = e.id_usuario
    WHERE e.fecha_creacion_empresa >= CONCAT(?, '-03-01')
    AND e.fecha_creacion_empresa < CONCAT(? + 1, '-03-01')`;

    const datos = [anio, anio];
    const datos2 = [anio, anio];

    let consulta = `
    SELECT 
      u.id_usuario, 
      u.nombre_usuario,
      e.id_empresa as id_entidad, 
      e.nombre_empresa as nombre_entidad, 
      e.tipo_empresa,
      u.email_usuario
    FROM usuarios u
    JOIN empresas e ON u.id_usuario = e.id_usuario
    WHERE e.fecha_creacion_empresa >= CONCAT(?, '-03-01')
    AND e.fecha_creacion_empresa < CONCAT(? + 1, '-03-01')`;

    if (mes) {
      consulta = consulta + ` AND MONTH(u.fecha_creacion_usuario) = ?`;
      consultaPaginas =
        consultaPaginas + ` AND MONTH(u.fecha_creacion_usuario) = ?`;
      datos.push(mes);
      datos2.push(mes);
    }

    if (nombre) {
      consulta = consulta + ` AND u.nombre_usuario LIKE ?`;
      consultaPaginas = consultaPaginas + ` AND u.nombre_usuario LIKE ?`;
      datos.push(`%${nombre}%`);
      datos2.push(`%${nombre}%`);
    }

    consulta =
      consulta +
      ` ORDER BY u.id_usuario
    LIMIT 10 OFFSET ?`;

    datos.push(offset || 0);

    const [resPaginas] = await pool.query(consultaPaginas, datos2);

    const [respuesta] = await pool.query(consulta, datos);

    const total_paginas = resPaginas[0].total_paginas;

    const { anterior, posterior } = paginacion(offset, total_paginas);

    let data = {
      usuarios: respuesta,
      anterior,
      posterior,
      anio,
      mes,
    };

    return res.status(200).json(data);
  } catch (error) {
    console.log("Error traer usuarios con empresa: " + error);
    return res.status(500).json({
      message:
        "Ocurrio un error al traer todos los usuarios con empresas, intentelo de nuevo mas tarde",
    });
  }
};

// Obtener usuarios asesores
const getUsuariosAsesores = async (req, res) => {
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
    SELECT 
      CEIL(COUNT(*) / 10) AS total_paginas
    FROM usuarios u
    JOIN asesores a ON u.id_usuario = a.id_usuario
    WHERE u.fecha_creacion_usuario >= CONCAT(?, '-03-01')
    AND u.fecha_creacion_usuario < CONCAT(? + 1, '-03-01')`;

    const datos = [anio, anio];
    const datos2 = [anio, anio];

    let consulta = `
    SELECT 
      u.id_usuario, 
      u.nombre_usuario,
      a.id_asesor as id_entidad, 
      a.nombre_y_apellido_asesor as nombre_entidad, 
      u.email_usuario
    FROM usuarios u
    JOIN asesores a ON u.id_usuario = a.id_usuario
    WHERE u.fecha_creacion_usuario >= CONCAT(?, '-03-01')
    AND u.fecha_creacion_usuario < CONCAT(? + 1, '-03-01')`;

    if (mes) {
      consulta = consulta + ` AND MONTH(u.fecha_creacion_usuario) = ?`;
      consultaPaginas =
        consultaPaginas + ` AND MONTH(u.fecha_creacion_usuario) = ?`;
      datos.push(mes);
      datos2.push(mes);
    }

    if (nombre) {
      consulta = consulta + ` AND u.nombre_usuario LIKE ?`;
      consultaPaginas = consultaPaginas + ` AND u.nombre_usuario LIKE ?`;
      datos.push(`%${nombre}%`);
      datos2.push(`%${nombre}%`);
    }

    consulta =
      consulta +
      ` ORDER BY u.id_usuario
    LIMIT 10 OFFSET ?`;

    datos.push(offset || 0);

    const [resPaginas] = await pool.query(consultaPaginas, datos2);

    const [respuesta] = await pool.query(consulta, datos);

    const total_paginas = resPaginas[0].total_paginas;

    const { anterior, posterior } = paginacion(offset, total_paginas);

    let data = {
      usuarios: respuesta,
      anterior,
      posterior,
      anio,
      mes,
    };

    return res.status(200).json(data);
  } catch (error) {
    console.log("Error al traer usuarios con asesores: " + error);
    return res.status(500).json({
      message:
        "Ocurrio un errro al traer todos los usuarios con asesores, intentelo de nuevo mas tarde",
    });
  }
};

// Obtener usuarios empleados
const getUsuariosEmpleados = async (req, res) => {
  let { pagina, anio, mes, nombre } = req?.body;

  // if (!anio) {
  //   anio = new Date().getFullYear();
  // }

  let offset = (pagina - 1) * 10;

  try {
    let consultaPaginas = `
    SELECT
      CEIL(COUNT(*) / 10) AS total_paginas
    FROM usuarios 
    WHERE rol_usuario = 'empleados'
    AND estado_usuario = 1
    `;

    const datos = [];
    const datos2 = [];

    let consulta = `
    SELECT
      u.id_usuario,
      u.nombre_usuario,
      u.email_usuario
    FROM usuarios u
    WHERE rol_usuario = 'empleados'
    AND estado_usuario = 1`;

    if (anio) {
      consulta =
        consulta +
        ` AND u.fecha_creacion_usuario >= CONCAT(?, '-03-01')
        AND u.fecha_creacion_usuario < CONCAT(? + 1, '-03-01')`;
      consultaPaginas =
        consultaPaginas +
        ` AND fecha_creacion_usuario >= CONCAT(?, '-03-01')
        AND fecha_creacion_usuario < CONCAT(? + 1, '-03-01')`;
      datos.push(anio, anio);
      datos2.push(anio, anio);
    }

    if (mes) {
      consulta = consulta + ` AND MONTH(u.fecha_creacion_usuario) = ?`;
      consultaPaginas =
        consultaPaginas + ` AND MONTH(fecha_creacion_usuario) = ?`;
      datos.push(mes);
      datos2.push(mes);
    }

    if (nombre) {
      consulta = consulta + ` AND u.nombre_usuario LIKE ?`;
      consultaPaginas = consultaPaginas + ` AND nombre_usuario LIKE ?`;
      datos.push(`%${nombre}%`);
      datos2.push(`%${nombre}%`);
    }

    consulta =
      consulta +
      ` ORDER BY u.id_usuario
    LIMIT 10 OFFSET ?`;

    datos.push(offset || 0);

    const [resPaginas] = await pool.query(consultaPaginas, datos2);

    const [respuesta] = await pool.query(consulta, datos);

    const total_paginas = resPaginas[0].total_paginas;

    const { anterior, posterior } = paginacion(offset, total_paginas);

    let data = {
      usuarios: respuesta,
      anterior,
      posterior,
    };

    return res.status(200).json(data);
  } catch (error) {
    console.log("Error al traer empleados: " + error);
    return res.status(500).json({
      message:
        "Ocurrio un error al traer los usuarios como empleados, intenelo de nuevo mas tarde",
    });
  }
};

const getUsuariosAdministradores = async (req, res) => {
  let { pagina, anio, mes, nombre } = req?.body;

  // if (!anio) {
  //   anio = new Date().getFullYear();
  // }

  let offset = (pagina - 1) * 10;

  try {
    let consultaPaginas = `
    SELECT
      CEIL(COUNT(*) / 10) AS total_paginas
    FROM usuarios
    WHERE rol_usuario = 'administrador'
    AND estado_usuario = 1
    `;

    const datos = [];
    const datos2 = [];

    let consulta = `
    SELECT
      id_usuario,
      nombre_usuario,
      email_usuario
    FROM usuarios 
    WHERE rol_usuario = 'administrador'
    AND estado_usuario = 1`;

    if (anio) {
      consulta =
        consulta +
        ` AND fecha_creacion_usuario >= CONCAT(?, '-03-01')
      AND fecha_creacion_usuario < CONCAT(? + 1, '-03-01')`;
      consultaPaginas =
        consultaPaginas +
        ` AND fecha_creacion_usuario >= CONCAT(?, '-03-01')
        AND fecha_creacion_usuario < CONCAT(? + 1, '-03-01')`;
      datos.push(anio, anio);
      datos2.push(anio, anio);
    }

    if (mes) {
      consulta = consulta + ` AND MONTH(fecha_creacion_usuario) = ?`;
      consultaPaginas =
        consultaPaginas + ` AND MONTH(fecha_creacion_usuario) = ?`;
      datos.push(mes);
      datos2.push(mes);
    }

    if (nombre) {
      consulta = consulta + ` AND nombre_usuario LIKE ?`;
      consultaPaginas = consultaPaginas + ` AND nombre_usuario LIKE ?`;
      datos.push(`%${nombre}%`);
      datos2.push(`%${nombre}%`);
    }

    consulta =
      consulta +
      ` ORDER BY id_usuario
    LIMIT 10 OFFSET ?`;

    datos.push(offset || 0);

    const [resPaginas] = await pool.query(consultaPaginas, datos2);

    const [respuesta] = await pool.query(consulta, datos);
    const total_paginas = resPaginas[0].total_paginas;

    const { anterior, posterior } = paginacion(offset, total_paginas);

    let data = {
      usuarios: respuesta,
      anterior,
      posterior,
    };

    return res.status(200).json(data);
  } catch (error) {
    console.log("Error al traer los usuarios administradores: " + error);
    return res.status(500).json({
      message:
        "Error al traer los usuarios administradores, intentelo de nuevo mas tarde",
    });
  }
};

// Actualizar usuario empleados por administrador o empleado
const updateUsuarioEmpleado = async (req, res, callback) => {
  let connection;
  try {
    const { id_usuario } = req.params;
    const {
      nombre_usuario,
      contrasena_usuario,
      email_usuario,
      id_empleado,
      estado_usuario,
    } = req.body;

    // Hash de la contraseña (si viene)
    const hash = contrasena_usuario
      ? await generarHash(contrasena_usuario)
      : null;
    // Obtener conexión del pool y comenzar transacción
    connection = await pool.getConnection();
    await connection.beginTransaction();

    let consultaUpdate = `
  UPDATE usuarios 
  SET nombre_usuario = ?, 
      email_usuario = ?
`;

    let paramsUpdate = [nombre_usuario, email_usuario];

    if (estado_usuario) {
      consultaUpdate += `, estado_usuario = ?`;
      paramsUpdate.push(estado_usuario);
    }

    if (contrasena_usuario) {
      consultaUpdate += `, contrasena_usuario = ?`;
      paramsUpdate.push(hash);
    }

    consultaUpdate += ` WHERE id_usuario = ?`;
    paramsUpdate.push(id_usuario);

    const [respuestaUpdate] = await connection.query(
      consultaUpdate,
      paramsUpdate
    );

    if (!respuestaUpdate || respuestaUpdate.affectedRows === 0) {
      // lanzamos para que se haga rollback en el catch
      throw Object.assign(
        new Error("Ocurrió un error al actualizar el usuario o no existe"),
        { status: 400 }
      );
    }

    const consultaMovimientos = `
      INSERT INTO movimientos_empleados (id_empleado, tipo_entidad, accion_realizada,id_entidad)
      VALUES (?, ?, ?,?)
    `;

    const [respuestaMovimientos] = await connection.query(consultaMovimientos, [
      id_empleado,
      "usuario",
      `Actualización de usuario: ${nombre_usuario}`,
      id_usuario,
    ]);

    if (!respuestaMovimientos || respuestaMovimientos.affectedRows === 0) {
      throw Object.assign(
        new Error("Ocurrió un error al crear el movimiento del usuario"),
        { status: 500 }
      );
    }

    // Si llegamos hasta acá todo OK -> commit
    await connection.commit();

    return res.status(200).json({
      message:
        "Usuario actualizado con éxito y movimiento registrado en la base de datos",
    });
  } catch (error) {
    console.error("Error al actualizar un usuario:", error);

    // ❌ Revertir si algo falló
    if (connection) await connection.rollback();

    return res.status(500).json({
      message:
        "Error al actualizar el usuario. Inténtalo nuevamente más tarde.",
      error: error.message,
    });
  } finally {
    // 🔚 Liberar la conexión siempre
    if (connection) connection.release();
  }
};

// Crear usuario empleados por administrador o empleado
const createUsuarioEmpleado = async (req, res) => {
  let connection;
  try {
    const { id_empleado } = req.params;
    const { nombre_usuario, contrasena_usuario, email_usuario } = req.body;

    connection = await pool.getConnection();
    await connection.beginTransaction();

    const hash = await generarHash(contrasena_usuario);

    const consultaInsert = `
      INSERT INTO usuarios (nombre_usuario, contrasena_usuario, email_usuario, rol_usuario)
      VALUES (?, ?, ?, ?)
    `;

    const [respuestaInsert] = await connection.query(consultaInsert, [
      nombre_usuario,
      hash,
      email_usuario,
      "empleados",
    ]);

    if (respuestaInsert.affectedRows === 0) {
      throw Object.assign(new Error("Error al intentar crear el usuario"), {
        status: 400,
      });
    }

    const id_usuario = respuestaInsert.insertId;

    const consultaMovimientos = `
      INSERT INTO movimientos_empleados (id_empleado, tipo_entidad, accion_realizada,id_entidad)
      VALUES (?, ?, ?,?)
    `;

    const [respuestaMovimientos] = await connection.query(consultaMovimientos, [
      id_empleado,
      "usuario",
      `Creación de usuario: ${nombre_usuario}`,
      id_usuario,
    ]);

    if (respuestaMovimientos.affectedRows === 0) {
      throw Object.assign(new Error("Error al registrar el movimiento"), {
        status: 400,
      });
    }

    await connection.commit();

    return res.status(200).json({
      message: "Usuario creado con exito y movimiento en la base de datos",
    });
  } catch (error) {
    console.error("Error:", error);

    // ❌ Revertir si algo falló
    if (connection) await connection.rollback();

    return res.status(500).json({
      message: "Error al crear el usuario. Inténtalo nuevamente más tarde.",
      error: error.message,
    });
  } finally {
    // 🔚 Liberar la conexión siempre
    if (connection) connection.release();
  }
};

//eliminar usuario empleados por administrador o empleado
const deleteUsuarioEmpleado = async (req, res) => {
  let connection;
  try {
    const { id_usuario } = req.params;
    const { rol_usuario, id_empleado } = req.body;

    if (rol_usuario !== "empleados") {
      return res.status(403).json({
        message: "No tienes permiso para eliminar usuarios empleados.",
      });
    }

    connection = await pool.getConnection();
    await connection.beginTransaction();

    //Consulta para traer el nombre del usuario afectado
    const traerNombre = `SELECT
    nombre_usuario
    FROM usuarios
    WHERE id_usuario = ?`;

    const [rows] = await pool.query(traerNombre, [id_usuario]);

    const nombre_empleado = rows[0].nombre_usuario;

    if (rows[0].length === 0) {
      return res.status(404).json({
        message: "Error al encontrar el usuario que realizo el movimiento",
      });
    }

    const consultaDelete = `
      UPDATE usuarios
      SET estado_usuario = 0
      WHERE id_usuario = ?
    `;

    const [respuestaDelete] = await connection.query(consultaDelete, [
      id_usuario,
    ]);

    if (respuestaDelete.affectedRows === 0) {
      throw Object.assign(new Error("Error al intentar eliminar el usuario"), {
        status: 400,
      });
    }

    const consultaMovimiento = `INSERT INTO movimientos_empleados(
    id_empleado,
    tipo_entidad,
    accion_realizada,
    id_entidad) VALUES (?,?,?,?)`;

    await pool.query(consultaMovimiento, [
      id_empleado,
      "usuario",
      `Se elimino al usuario ${nombre_empleado}`,
      id_usuario,
    ]);

    await connection.commit();

    return res.status(200).json({
      message: "Usuario eliminado con éxito.",
    });
  } catch (error) {
    console.error("Error al eliminar usuario:", error);
    if (connection) await connection.rollback();
    return res.status(500).json({
      message: "Error al eliminar el usuario. Inténtalo nuevamente más tarde.",
      error: error.message,
    });
  } finally {
    if (connection) connection.release();
  }
};

module.exports = {
  getAños,
  getUsuariosEmpresa,
  getUsuariosAsesores,
  getUsuariosEmpleados,
  getUsuariosAdministradores,
  updateUsuarioEmpleado,
  createUsuarioEmpleado,
  deleteUsuarioEmpleado,
};
