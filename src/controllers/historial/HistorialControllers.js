const pool = require("../../config/db");

const getHistorialMultas = async (req, res)=>{
    try{
        const consulta = `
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
            join usuarios u on u.id_usuario=me.id_empleado
            join expedientes e on e.id_expediente=me.id_entidad
            join pagos_expedientes pe on pe.id_expediente=e.id_expediente
            join empresas em on em.id_empresa=e.id_empresa
            where me.tipo_entidad="multa" or me.tipo_entidad="comprobante_multa"
            ORDER BY me.fecha_creacion_movimiento_empleado DESC
            limit 50;
        `
        const [result] = await pool.query(consulta);

        if(result.length === 0){
            return res.status(404).json({message: "No se encontraron multas"});
        }
        res.json(result);
        
    }catch(error){
        res.status(500).json({message: error.message});
        console.log("Error: " + error.message);
    }
};

module.exports = {
    getHistorialMultas,
}