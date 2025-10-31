const conexion = require("../config/db");

//trae los asesores autorizados con sus respectivas empresas
const verAsesores = (req, res) => {
    const consulta = `
        SELECT 
            a.id_asesor,
            a.nombre_y_apellido_asesor,
            a.dni_asesor,
            a.telefono_asesor, 
            a.email_asesor,
            a.domicilio_asesor,
            a.titulo_asesor,
            a.numero_matricula_asesor,
            a.titulo_otorgado_asesor,
            e.id_empresa,
            e.nombre_empresa,
            au.tipo_tramite,
            au.fecha_creacion_autorizacion
        FROM asesores a
        JOIN autorizaciones au ON a.id_asesor = au.id_asesor
        LEFT JOIN empresas e ON e.id_empresa = au.id_empresa
        WHERE YEAR(au.fecha_creacion_autorizacion) = YEAR(CURDATE())
        ORDER BY a.nombre_y_apellido_asesor, e.nombre_empresa;
    `;

    conexion.query(consulta, (error, result) => {
        if (error) {
            console.error("Error al obtener los asesores:", error);
            return res.status(500).json({ mensaje: "Error al obtener los asesores" });
        }

        // Agrupar asesores y sus empresas
        const asesoresMap = new Map();

        result.forEach(row => {//itera sobre cada fila del resultado de la consulta
            if (!asesoresMap.has(row.id_asesor)) {
                asesoresMap.set(row.id_asesor, {
                    id_asesor: row.id_asesor,
                    nombre_y_apellido_asesor: row.nombre_y_apellido_asesor,
                    dni_asesor: row.dni_asesor,
                    telefono_asesor: row.telefono_asesor,
                    email_asesor: row.email_asesor,
                    domicilio_asesor: row.domicilio_asesor,
                    titulo_asesor: row.titulo_asesor,
                    numero_matricula_asesor: row.numero_matricula_asesor,
                    titulo_otorgado_asesor: row.titulo_otorgado_asesor,
                    tipo_tramite: row.tipo_tramite,
                    fecha_creacion_autorizacion: row.fecha_creacion_autorizacion,
                    empresas: []
                });
            }

            if (row.id_empresa && row.nombre_empresa) {//verifica si el asesor tiene una empresa asociada
                const asesor = asesoresMap.get(row.id_asesor);//obtiene el asesor del mapa
                // Evita empresas duplicadas
                if (!asesor.empresas.some(emp => emp.id_empresa === row.id_empresa)) {//verifica si la empresa ya fue agregada al array de empresas del asesor
                    asesor.empresas.push({
                        id_empresa: row.id_empresa,
                        nombre_empresa: row.nombre_empresa
                    });
                }
            }
        });

        const asesores = Array.from(asesoresMap.values());
        res.status(200).json(asesores);
    });
};

//trae los asesores no autorizados con sus respectivas empresas
const verAsesoresNoAutorizados = (req, res) => {
    const consulta = `
        SELECT 
            a.id_asesor, 
            a.nombre_y_apellido_asesor,
            a.dni_asesor,
            a.telefono_asesor, 
            a.email_asesor,
            a.domicilio_asesor,
            a.titulo_asesor,
            a.numero_matricula_asesor,
            a.titulo_otorgado_asesor,
            e.id_empresa,
            e.nombre_empresa
        FROM asesores a
        LEFT JOIN autorizaciones au ON a.id_asesor = au.id_asesor
        LEFT JOIN empresas e ON e.id_empresa = au.id_empresa
        WHERE a.id_asesor NOT IN (
            SELECT id_asesor FROM autorizaciones 
            WHERE YEAR(fecha_creacion_autorizacion) = YEAR(CURDATE())
        )
        ORDER BY a.nombre_y_apellido_asesor;
    `;

    conexion.query(consulta, (error, result) => {
        if (error) {
            console.error("Error al obtener los asesores no autorizados:", error);
            return res.status(500).json({ mensaje: "Error al obtener los asesores no autorizados" });
        }

        // Agrupar empresas por asesor
        const asesoresMap = new Map();

        result.forEach(row => { //itera sobre cada fila del resultado de la consulta
            if (!asesoresMap.has(row.id_asesor)) {
                asesoresMap.set(row.id_asesor, {
                    id_asesor: row.id_asesor,
                    nombre_y_apellido_asesor: row.nombre_y_apellido_asesor,
                    dni_asesor: row.dni_asesor,
                    telefono_asesor: row.telefono_asesor,
                    email_asesor: row.email_asesor,
                    domicilio_asesor: row.domicilio_asesor,
                    titulo_asesor: row.titulo_asesor,
                    numero_matricula_asesor: row.numero_matricula_asesor,
                    titulo_otorgado_asesor: row.titulo_otorgado_asesor,
                    empresas: []//inicializa un array vacio para las empresas del asesor
                });
            }

            if (row.id_empresa && row.nombre_empresa) { //verifica si el asesor tiene una empresa asociada
                asesoresMap.get(row.id_asesor).empresas.push({//agrega la empresa al array de empresas del asesor
                    id_empresa: row.id_empresa,
                    nombre_empresa: row.nombre_empresa
                });
            }
        });

        const asesores = Array.from(asesoresMap.values());

        res.status(200).json(asesores);
    });
};

//trae la informacion de un asesor y sus empresas
const infoAsesorEmpresa = (req, res) => {
    const { id_asesor } = req.params;

    const consulta = `
    SELECT
        a.id_asesor, 
        a.nombre_y_apellido_asesor,
        a.dni_asesor,
        a.telefono_asesor,
        a.email_asesor,
        a.domicilio_asesor,
        a.titulo_asesor,
        a.numero_matricula_asesor,
        a.titulo_otorgado_asesor,
        e.id_empresa,
        e.nombre_empresa,
        e.tipo_maquinaria,
        e.tipo_empresa,
        e.subtipo_empresa,
        e.cuit_empresa,
        e.domicilio_legal_empresa,
        e.domicilio_real_empresa,
        e.localidad_empresa,
        e.departamento_empresa,
        e.provincia_empresa,
        e.telefono_empresa,
        e.email_empresa,
        e.titular_empresa,
        e.dni_titular,
        e.domicilio_titular,
        e.departamento_titular,
        e.provincia_titular,
        e.telefono_titular,
        e.email_titular
    FROM asesores a
    LEFT JOIN asesor_empresa ae ON a.id_asesor = ae.id_asesor
    LEFT JOIN empresas e ON e.id_empresa = ae.id_empresa
    WHERE a.id_asesor = ?;
    `;

    conexion.query(consulta, [id_asesor], (error, result) => {
        if (error) {
            console.error("Error al obtener la información del asesor:", error);
            return res.status(500).json({ mensaje: "Error al obtener la información del asesor" });
        }

        if (result.length === 0) {
            return res.status(404).json({ mensaje: "Asesor no encontrado" });
        }

        // Armar la estructura de salida
        const asesorInfo = {  //crea el objeto asesorInfo con los datos del asesor
            id_asesor: result[0].id_asesor,
            nombre_y_apellido_asesor: result[0].nombre_y_apellido_asesor,
            dni_asesor: result[0].dni_asesor,
            telefono_asesor: result[0].telefono_asesor,
            email_asesor: result[0].email_asesor,
            domicilio_asesor: result[0].domicilio_asesor,
            titulo_asesor: result[0].titulo_asesor,
            numero_matricula_asesor: result[0].numero_matricula_asesor,
            titulo_otorgado_asesor: result[0].titulo_otorgado_asesor,
            empresas: []
        };

        // Agregar las empresas (si tiene)
        result.forEach(row => {
            if (row.id_empresa) {
                asesorInfo.empresas.push({
                    id_empresa: row.id_empresa,
                    nombre_empresa: row.nombre_empresa,
                    tipo_maquinaria: row.tipo_maquinaria,
                    tipo_empresa: row.tipo_empresa,
                    subtipo_empresa: row.subtipo_empresa,
                    cuit_empresa: row.cuit_empresa,
                    domicilio_legal_empresa: row.domicilio_legal_empresa,
                    domicilio_real_empresa: row.domicilio_real_empresa,
                    localidad_empresa: row.localidad_empresa,
                    departamento_empresa: row.departamento_empresa,
                    provincia_empresa: row.provincia_empresa,
                    telefono_empresa: row.telefono_empresa,
                    email_empresa: row.email_empresa,
                    titular_empresa: row.titular_empresa,
                    dni_titular: row.dni_titular,
                    domicilio_titular: row.domicilio_titular,
                    departamento_titular: row.departamento_titular,
                    provincia_titular: row.provincia_titular,
                    telefono_titular: row.telefono_titular,
                    email_titular: row.email_titular
                });
            }
        });

        res.status(200).json(asesorInfo);
    });
};

module.exports = { 
    verAsesores,
    verAsesoresNoAutorizados,
    infoAsesorEmpresa
};