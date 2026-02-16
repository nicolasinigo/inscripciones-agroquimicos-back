const pool = require("../config/db");
const { generarHash } = require("../utils/hashUtils");
const { paginacion } = require("../utils/paginacion/paginacion");

// Obtener usuarios empresa
const getUsuariosEmpresa = async (req, res) => {
  let { pagina } = req?.body;

  let offset = (pagina - 1) * 10;

  try {
    const consultaPaginas = `
    SELECT 
      CEIL(COUNT(*) / 10) AS total_paginas
    FROM usuarios u
    JOIN empresas e ON u.id_usuario = e.id_usuario
    `;

    const consulta = `SELECT 
          u.id_usuario, 
          u.nombre_usuario,
          e.id_empresa, 
          e.nombre_empresa,
          e.tipo_empresa,
          u.email_usuario
          FROM usuarios u
          JOIN empresas e ON u.id_usuario = e.id_usuario
          ORDER BY u.id_usuario
          LIMIT 10 OFFSET ?`;

    const [respuesta] = await pool.query(consulta, [offset || 0]);

    // if (respuesta.length === 0) {
    //   return res
    //     .status(404)
    //     .json({ message: "No se encontraron usuarios con empresas" });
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
      usuarios: respuesta,
      anterior,
      posterior,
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
  let { pagina } = req?.body;

  let offset = (pagina - 1) * 10;

  try {
    const consultaPaginas = `
    SELECT 
      CEIL(COUNT(*) / 10) AS total_paginas
    FROM usuarios u
    JOIN asesores a ON u.id_usuario = a.id_usuario;
    `;

    const consulta = `SELECT 
          u.id_usuario, 
          u.nombre_usuario,
          a.id_asesor, 
          a.nombre_y_apellido_asesor, 
          a.email_asesor
          FROM usuarios u
          JOIN asesores a ON u.id_usuario = a.id_usuario
          ORDER BY u.id_usuario
          LIMIT 10 OFFSET ?`;

    const [respuesta] = await pool.query(consulta, [offset || 0]);

    // if (respuesta.length === 0) {
    //   return res
    //     .status(404)
    //     .json({ message: "No se encontrar usuarios con asesores" });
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
      usuarios: respuesta,
      anterior,
      posterior,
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
  let { pagina } = req?.body;

  let offset = (pagina - 1) * 10;

  try {
    const consultaPaginas = `
    SELECT
      CEIL(COUNT(*) / 10) AS total_paginas
    FROM usuarios
    WHERE rol_usuario = 'empleados' AND estado_usuario=1`;

    const consulta = `SELECT
    id_usuario,
    nombre_usuario,
    email_usuario
    FROM usuarios
    WHERE rol_usuario = "empleados" AND estado_usuario = 1
    ORDER BY id_usuario
    LIMIT 10 OFFSET ?`;

    const [respuesta] = await pool.query(consulta, [offset || 0]);

    // if (respuesta.length === 0) {
    //   return res
    //     .status(404)
    //     .json({ message: "No se encontraron usuarios como empleados" });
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

//SE LA DEJA CREADA PARA USO POSTERIORES PERO NO SE USA AHORA
//Actualizar usuario empresa o asesores
const updateUsuario = (req, res) => {
  const { id_usuario } = req.params;

  const { nombre_usuario, contraseña_usuario, email_usuario } = req.body;

  // Verificar si el usuario existe
  const consulta = `select * from usuarios where id_usuario = ?`;

  pool.query(consulta, [id_usuario], (error, results) => {
    if (error) {
      console.error("Error al buscar el usuario:", error);
      return res.status(500).json({ message: "Error en el servidor" });
    } else if (results.length === 0) {
      return res.status(404).json({ message: "Usuario no encontrado" });
    }

    // Actualizar el usuario
    const consultaUpdate = `update usuarios set 
            nombre_usuario = ?, 
            contrasena_usuario = ?, 
            email_usuario = ?
            where id_usuario = ?`;

    pool.query(
      consultaUpdate,
      [nombre_usuario, contraseña_usuario, email_usuario, id_usuario],
      (error2, results2) => {
        if (error2) {
          console.error("Error al actualizar el usuario:", error2);
          return res.status(500).json({ message: "Error en el servidor" });
        }
        res.status(200).json({ message: "Usuario actualizado correctamente" });
      }
    );
  });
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
      email_usuario = ?,
      estado_usuario = ?
`;

console.log(id_usuario);
console.log(id_empleado);



    let paramsUpdate = [nombre_usuario, email_usuario, estado_usuario || ""];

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
    console.error("Error:", error);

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
  getUsuariosEmpresa,
  getUsuariosAsesores,
  getUsuariosEmpleados,
  updateUsuarioEmpleado,
  createUsuarioEmpleado,
  deleteUsuarioEmpleado,
};
