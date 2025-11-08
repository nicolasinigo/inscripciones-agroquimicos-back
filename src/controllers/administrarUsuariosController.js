const conexion = require("../config/db");

// Obtener usuarios empresa
const getUsuariosEmpresa = (req, res) => {
  const consulta = `SELECT 
        u.id_usuario, 
        u.nombre_usuario,
        e.id_empresa, 
        e.nombre_empresa, 
        u.email_usuario
        FROM usuarios u
        JOIN empresas e ON u.id_usuario = e.id_usuario;`;

  conexion.query(consulta, (error, resultados) => {
    if (error) {
      console.error("Error al obtener los usuarios de la empresa:", error);
      return res.status(500).json({ mensaje: "Error en el servidor" });
    }
    res.status(200).json(resultados);
  });
};

// Obtener usuarios asesores
const getUsuariosAsesores = (req, res) => {
  const consulta = `SELECT 
        u.id_usuario, 
        u.nombre_usuario,
        a.id_asesor, 
        a.nombre_y_apellido_asesor, 
        a.email_asesor
        FROM usuarios u
        JOIN asesores a ON u.id_usuario = a.id_usuario;`;

  conexion.query(consulta, (error, resultados) => {
    if (error) {
      console.error("Error al obtener los usuarios de la empresa:", error);
      return res.status(500).json({ mensaje: "Error en el servidor" });
    }
    res.status(200).json(resultados);
  });
};

// Obtener usuarios empleados
const getUsuariosEmpleados = (req, res) => {
  const consulta = `SELECT
    id_usuario,
    nombre_usuario,
    email_usuario
    FROM usuarios
    WHERE rol_usuario = 'empleados' AND estado_usuario=1;`;

  conexion.query(consulta, (error, resultados) => {
    if (error) {
      console.error("Error al obtener los usuarios empleados:", error);
      return res.status(500).json({ mensaje: "Error en el servidor" });
    }
    res.status(200).json(resultados);
  });
};

//SE LA DEJA CREADA PARA USO POSTERIORES PERO NO SE USA AHORA
//Actualizar usuario empresa o asesores
const updateUsuario = (req, res) => {
  const { id_usuario } = req.params;

  const { nombre_usuario, contraseña_usuario, email_usuario } = req.body;

  // Verificar si el usuario existe
  const consulta = `select * from usuarios where id_usuario = ?`;

  conexion.query(consulta, [id_usuario], (error, results) => {
    if (error) {
      console.error("Error al buscar el usuario:", error);
      return res.status(500).json({ mensaje: "Error en el servidor" });
    } else if (results.length === 0) {
      return res.status(404).json({ mensaje: "Usuario no encontrado" });
    }

    // Actualizar el usuario
    const consultaUpdate = `update usuarios set 
            nombre_usuario = ?, 
            contrasena_usuario = ?, 
            email_usuario = ?
            where id_usuario = ?`;

    conexion.query(
      consultaUpdate,
      [nombre_usuario, contraseña_usuario, email_usuario, id_usuario],
      (error2, results2) => {
        if (error2) {
          console.error("Error al actualizar el usuario:", error2);
          return res.status(500).json({ mensaje: "Error en el servidor" });
        }
        res.status(200).json({ mensaje: "Usuario actualizado correctamente" });
      }
    );
  });
};

//Actualizar usuario empleados por administrador o empleado
const updateUsuarioEmpleado = (req, res) => {
  const { id_empleado } = req.params;

  const { nombre_usuario, contraseña_usuario, email_usuario } = req.body;

  // Actualizar el usuario
  const consultaUpdate = `update usuarios set 
        nombre_usuario = ?, 
        contrasena_usuario = ?, 
        email_usuario = ?
        where id_usuario = ?`;

  conexion.query(
    consultaUpdate,
    nombre_usuario,
    contraseña_usuario,
    email_usuario,
    id_empleado
  );

  // Registrar el movimiento
  const tabla_afectada = "usuarios";
  const accion_realizada = `Actualización de usuario: ${nombre_usuario}`;

  const consultaMovimientos = `insert into movimientos_empleados
            (id_empleado, tabla_afectada,accion_realizada)
            values (?, ?, ?)`;
};

const createUsuarioEmpleado = (req, res) => {
  // Obtener el ID del administrador o empleado desde los parámetros de la ruta
  const { id_empleado } = req.params;
  // Obtener los datos del nuevo usuario desde el cuerpo de la solicitud
  const { nombre_usuario, contraseña_usuario, email_usuario, rol_usuario } =
    req.body;

  // Crear el nuevo usuario
  const consultaInsert = `insert into usuarios
          (nombre_usuario, contrasena_usuario, email_usuario, rol_usuario, estado_usuario)
          values (?, ?, ?, ?, 1)`;

  // Verificar el rol del usuario que realiza la solicitud
  const consulta = `select * from usuarios where id_usuario = ?`;

  // Registrar el movimiento
  const tabla_afectada = "usuarios";
  const accion_realizada = `Creación de usuario: ${nombre_usuario}`;

  const consultaMovimientos = `insert into movimientos_empleados
                  (id_empleado, tabla_afectada,accion_realizada)
                  values (?, ?, ?)`;
};

module.exports = {
  getUsuariosEmpresa,
  getUsuariosAsesores,
  getUsuariosEmpleados,
  updateUsuarioEmpleado,
  createUsuarioEmpleado,
};
