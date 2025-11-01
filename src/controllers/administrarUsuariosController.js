const conexion = require("../config/db");

const getUsuariosEmpresa = (req, res) => {

    const consulta = `SELECT 
        u.id_usuario, 
        nombre_usuario,
        e.id_empresa, 
        e.nombre_empresa, 
        u.email_usuario
        FROM usuarios u
        join empresas e on u.id_usuario = e.id_usuario;`;

    conexion.query(consulta, (error, resultados) => {
        if (error) {
            console.error("Error al obtener los usuarios de la empresa:", error);
            return res.status(500).json({ mensaje: "Error en el servidor" });
        }
        res.status(200).json(resultados);
    });
}

const getUsuariosAsesores = (req, res) => {

    const consulta = `SELECT 
        u.id_usuario, 
        nombre_usuario,
        a.id_asesor, 
        a.nombre_y_apellido_asesor, 
        a.email_asesor
        FROM usuarios u
        join asesores a on u.id_usuario = a.id_usuario;`;

    conexion.query(consulta, (error, resultados) => {
        if (error) {
            console.error("Error al obtener los usuarios de la empresa:", error);
            return res.status(500).json({ mensaje: "Error en el servidor" });
        }
        res.status(200).json(resultados);
    });
}

const getUsuariosEmpleados = (req, res) => {

    const consulta = `SELECT
        id_usuario,
        nombre_usuario,
        email_usuario
        from usuarios
        where rol_usuario = 'empleados' and estado_usuario=1;`;

    conexion.query(consulta, (error, resultados) => {
        if (error) {
            console.error("Error al obtener los usuarios empleados:", error);
            return res.status(500).json({ mensaje: "Error en el servidor" });
        }
        res.status(200).json(resultados);;
    });
}

const updateUsuarioEmpleado = (req, res) => {

    const { id_administrador } = req.params;

    const {
        id_usuario,
        nombre_usuario,
        contraseña_usuario,
        email_usuario,
        rol_usuario
    }= req.body;

    console.log(req.body);
    console.log(id_administrador);

    const consulta = `select * from usuarios where id_usuario = ?`;

    conexion.query(consulta, [id_administrador], (error, results) => {
        if (error) {
            console.error("Error al buscar el usuario:", error);
            return res.status(500).json({ mensaje: "Error en el servidor" });
        } else if (results.length === 0) {
            return res.status(404).json({ mensaje: "Usuario no encontrado" });
        }

        if (results[0].rol_usuario !== 'administrador' || results[0].rol_usuario !== 'empleados') {
            return res.status(403).json({ mensaje: "No autorizado para actualizar este usuario" });
        }
        const consultaUpdate = `update usuarios set 
            nombre_usuario = ?, 
            contrasena_usuario = ?, 
            email_usuario = ?, 
            rol_usuario = ? 
            where id_usuario = ?`;

        conexion.query(consultaUpdate, [
            nombre_usuario,
            contraseña_usuario,
            email_usuario,
            rol_usuario,
            id_usuario
        ], (error2, results2) => {
            if (error2) {
                console.error("Error al actualizar el usuario:", error2);
                return res.status(500).json({ mensaje: "Error en el servidor" });
            }

            const consultaMovimientos= `insert into movimientos_
                (id_usuario_movimiento, tipo_movimiento, fecha_movimiento)
                values (?, ?, NOW())`;

            res.status(200).json({ mensaje: "Usuario actualizado correctamente" });;
        });
    });
}

module.exports = {  
    getUsuariosEmpresa,
    getUsuariosAsesores,
    getUsuariosEmpleados,
    updateUsuarioEmpleado
};