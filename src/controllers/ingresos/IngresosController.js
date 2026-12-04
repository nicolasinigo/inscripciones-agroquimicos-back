const pool = require("../../config/db");

const getIngresos = async (req, res) => {
  try {
    const { mes, anio } = req.query;

    console.log("Mes recibido:", mes); // Agrega este console.log para depuración
    console.log("Año recibido:", anio); // Agrega este console.log para depuración

    let consultaMultas = ` select 
	        me.fecha_creacion_movimiento_empleado as fecha_creacion_movimiento_empleado,
	        em.nombre_empresa as nombre_empresa,
            "Pago de Multa" as tipo_ingreso,
            pe.estado_de_pago_expediente as estado_pago,
            pe.monto_pago_expediente as monto
        from movimientos_empleados me
        join usuarios u on u.id_usuario=me.id_empleado
        join expedientes e on e.id_expediente=me.id_entidad
        join pagos_expedientes pe on pe.id_expediente=e.id_expediente
        join empresas em on em.id_empresa=e.id_empresa
        where pe.estado_de_pago_expediente="aprobado" and (me.tipo_entidad="multa" or me.tipo_entidad="comprobante_multa") `;

    let consultaInscripciones = ` select 
	        me.fecha_creacion_movimiento_empleado as fecha_creacion_movimiento_empleado,
            e.nombre_empresa as nombre_empresa,
            "Inscripcion Anual" as tipo_ingreso,
            p.estado_de_pago as estado_pago,
            p.monto_pago as monto
        from movimientos_empleados me
        join documentos d on d.id_documento=me.id_entidad
	    join pagos p on p.id_pago=d.id_pago
        join usuarios u on u.id_usuario=p.id_usuario
        join empresas e on e.id_usuario=u.id_usuario
        where me.tipo_entidad="comprobantes" and p.estado_de_pago="aprobado"
        `;

    if (mes) {
      consultaMultas += ` and MONTH(me.fecha_creacion_movimiento_empleado) = ${mes} `;
      consultaInscripciones += ` and MONTH(me.fecha_creacion_movimiento_empleado) = ${mes} `;
    }

    if (anio) {
      consultaMultas += ` and YEAR(me.fecha_creacion_movimiento_empleado) = ${anio} `;
      consultaInscripciones += ` and YEAR(me.fecha_creacion_movimiento_empleado) = ${anio} `;
    }

    const [rows] = await pool.query(consultaMultas);

    const [rows2] = await pool.query(consultaInscripciones);
    console.log("Consulta Inscripciones:", rows2); // Agrega este console.log para depuración

    const ingresos = [...rows, ...rows2];
    console.log("Ingresos obtenidos:", ingresos); // Agrega este console.log para depuración

    return res.status(200).json(ingresos);
  } catch (error) {
    console.error("Error al buscar los ingresos:", error);
    res.status(500).json({ error: "Error al buscar los ingresos" });
  }
};

//traer meses disponibles sin repetirlos
const getMesesDisponibles = async (req, res) => {
  try {
    const [rows] = await pool.query(`
            select DISTINCT MONTH(fecha_creacion_movimiento_empleado) as mes
            from movimientos_empleados
            where tipo_entidad in ("multa", "comprobante_multa")
        `);
    res.status(200).json(rows);
  } catch (error) {
    console.error("Error al buscar los meses disponibles:", error);
    res.status(500).json({ error: "Error al buscar los meses disponibles" });
  }
};

//traer años disponibles sin repetirlos
const getAñosDisponibles = async (req, res) => {
  try {
    const [rows] = await pool.query(`
            select DISTINCT YEAR(fecha_creacion_movimiento_empleado) as anio
            from movimientos_empleados
            where tipo_entidad in ("multa", "comprobante_multa")
        `);
    res.status(200).json(rows);
  } catch (error) {
    console.error("Error al buscar los años disponibles:", error);
    res.status(500).json({ error: "Error al buscar los años disponibles" });
  }
};

module.exports = {
  getIngresos,
  getMesesDisponibles,
  getAñosDisponibles,
};
