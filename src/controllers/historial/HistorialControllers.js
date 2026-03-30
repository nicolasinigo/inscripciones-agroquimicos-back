const pool = require("../../config/db");

// Controlador para obtener el historial de multas
const getHistorialMultas = async (req, res) => {
    try {
        const { empresa, anio, mes } = req.query;
        console.log("Empresa:", empresa);
        console.log("Año:", anio);
        console.log("Mes:", mes);

        let consulta = `
        select 
            u.nombre_usuario, 
            me.accion_realizada,
            me.fecha_creacion_movimiento_empleado, 
            e.numero_expediente, 
            em.nombre_empresa, 
            e.estado_notificacion,
            pe.monto_pago_expediente,
            pe.estado_de_pago_expediente
        from movimientos_empleados me
        join usuarios u on u.id_usuario = me.id_empleado
        join expedientes e on e.id_expediente = me.id_entidad
        join pagos_expedientes pe on pe.id_expediente = e.id_expediente
        join empresas em on em.id_empresa = e.id_empresa
        where (me.tipo_entidad = "multa" or me.tipo_entidad = "comprobante_multa")
    `;

        let params = [];

        // 🔎 filtro por empresa
        if (empresa) {
            consulta += ` AND em.nombre_empresa LIKE ?`;
            params.push(`%${empresa}%`);
        }
        // 🔎 filtro por año
        if (anio) {
            consulta += ` AND YEAR(me.fecha_creacion_movimiento_empleado) = ?`;
            params.push(anio);
        }
        // 🔎 filtro por mes
        if (mes) {
            consulta += ` AND MONTH(me.fecha_creacion_movimiento_empleado) = ?`;
            params.push(mes);
        }

        consulta += `
        ORDER BY me.fecha_creacion_movimiento_empleado DESC
    `;
        // si no se proporciona un filtro de empresa, limitar a los 10 registros más recientes
        if (empresa == "") {
            consulta += `LIMIT 50`;
        }

        const [result] = await pool.query(consulta, params);

        if (result.length === 0) {
            return res.status(404).json({ message: "No se encontraron registros" });
        }

        res.json(result);

    } catch (error) {
        console.log("Error:", error.message);
        res.status(500).json({ message: error.message });
    }
};

// controlador para obtener el historial de validar empresas

const getHistorialValidarEmpresas = async (req, res) => {
    try {
        const { empresa, anio, mes } = req.query;

        let consulta = `
        select 
            u.nombre_usuario, 
            e.nombre_empresa,
            d.nombre_documento, 
            me.accion_realizada, 
            d.estado_revision_documento, 
            me.fecha_creacion_movimiento_empleado 
        from movimientos_empleados me
        join usuarios u on u.id_usuario = me.id_empleado
        join documentos d on d.id_documento = me.id_entidad
        join autorizaciones a on d.id_autorizacion = a.id_autorizacion
        join empresas e on a.id_empresa = e.id_empresa
        where (me.tipo_entidad="documento" 
        or me.tipo_entidad="documentos" 
        or me.tipo_entidad="comprobante")
    `;

        let params = [];

        // 🔎 filtro por nombre de empresa
        if (empresa) {
            consulta += ` AND e.nombre_empresa LIKE ?`;
            params.push(`%${empresa}%`);
        }
        // 🔎 filtro por año
        if (anio) {
            consulta += ` AND YEAR(me.fecha_creacion_movimiento_empleado) = ?`;
            params.push(anio);
        }
        // 🔎 filtro por mes
        if (mes) {
            consulta += ` AND MONTH(me.fecha_creacion_movimiento_empleado) = ?`;
            params.push(mes);
        }

        consulta += `
        ORDER BY me.fecha_creacion_movimiento_empleado DESC
    `;

        // si no se proporciona un filtro de empresa, limitar a los 10 registros más recientes
        if (empresa == "") {
            consulta += `LIMIT 10`;
        }

        const [result] = await pool.query(consulta, params);

        if (result.length === 0) {
            return res.status(404).json({ message: "No se encontraron registros" });
        }

        res.json(result);

    } catch (error) {
        console.log("Error:", error.message);
        res.status(500).json({ message: error.message });
    }
};

// controlador para obtener el historial de cursos de capacitación

const getHistorialCursos = async (req, res) => {
    try {
        const { empresa, anio, mes } = req.query;
        console.log("Empresa:", empresa);
        console.log("Año:", anio);
        console.log("Mes:", mes);

        let consulta = `
         select 
	        u.nombre_usuario, 
	        c.nombre_curso, 
	        me.accion_realizada, 
	        c.fecha_inicio_curso, 
	        me.fecha_creacion_movimiento_empleado  
        from movimientos_empleados me
        join usuarios u on u.id_usuario=me.id_empleado
        join cursos c on c.id_curso=me.id_entidad
        where me.tipo_entidad="curso"`

        let params = [];

        // 🔎 filtro por empresa
        //filtros de búsqueda
         if (empresa) {
            consulta += ` AND c.nombre_curso LIKE ?`;
            params.push(`%${empresa}%`);
        }
        // 🔎 filtro por año
        if (anio) {
            consulta += ` AND YEAR(c.fecha_inicio_curso) = ?`;
            params.push(anio);
        }
        // 🔎 filtro por mes
        if (mes) {
            consulta += ` AND MONTH(c.fecha_inicio_curso) = ?`;
            params.push(mes);
        }

        consulta += `
        ORDER BY me.fecha_creacion_movimiento_empleado DESC
    `;

        const [result] = await pool.query(consulta, params);

        if (result.length === 0) {
            return res.status(404).json({ message: "No se encontraron registros" });
        }
        res.json(result);
    }
    catch (error) {
        res.status(500).json({ message: error.message });
        console.log("Error: " + error.message);
    }
};

module.exports = {
    getHistorialMultas,
    getHistorialValidarEmpresas,
    getHistorialCursos
}