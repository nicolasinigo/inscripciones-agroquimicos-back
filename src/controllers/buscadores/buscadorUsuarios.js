const pool = require("../../config/db");

const buscarUsuarios = async (req, res) => {
  const { nombre } = req.body;

  try {
    const consultaEmpresas = `
    SELECT 
        u.id_usuario, 
        u.nombre_usuario,
        e.id_empresa, 
        e.nombre_empresa,
        e.tipo_empresa,
        u.email_usuario
    FROM usuarios u
    JOIN empresas e ON u.id_usuario = e.id_usuario
    WHERE u.nombre_usuario LIKE ?
    ORDER BY u.id_usuario`;

    const consultaAsesores = `
    SELECT 
        u.id_usuario, 
        u.nombre_usuario,
        a.id_asesor, 
        a.nombre_y_apellido_asesor, 
        a.email_asesor
    FROM usuarios u
    JOIN asesores a ON u.id_usuario = a.id_usuario
    WHERE u.nombre_usuario LIKE ?
    ORDER BY u.id_usuario`;

    const consultaEmpleados = `
    SELECT
        id_usuario,
        nombre_usuario,
        email_usuario
    FROM usuarios
    WHERE rol_usuario = "empleados" AND estado_usuario = 1
    AND nombre_usuario LIKE ?
    ORDER BY id_usuario`;

    const [resEmpresas] = await pool.query(consultaEmpresas, [`%${nombre}%`]);

    const [resAsesores] = await pool.query(consultaAsesores, [`%${nombre}%`]);

    const [resEmpleados] = await pool.query(consultaEmpleados, [`%${nombre}%`]);

    if (
      resEmpresas.length === 0 &&
      resAsesores.length === 0 &&
      resEmpleados.length === 0
    ) {
      return res
        .status(404)
        .json({ message: "No se encontraron usuarios con ese nombre" });
    }

    const data = {
        empresas: resEmpresas,
        asesores: resAsesores,
        empleados: resEmpleados
    }
    
    return res.status(200).json(data);
  } catch (error) {
    console.log("Error al buscar usuarios: " + error);
    return res.status(500).json({ message: "Error al buscar usuarios" });
  }
};

module.exports = buscarUsuarios;
