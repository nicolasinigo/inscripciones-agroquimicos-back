const pool = require("../../config/db");

const cargarHabilitacionMunicipalComunal = async (req, res) => {
    const { id_usuario } = req.params;

    const id_documento = req.headers["x-id_documento"];

    let connection;

    try {
        if (!req.file) {
            throw Object.assign(new Error(`No se recibio ningun archivo`), {
                status: 400,
            });
        }

        if (id_documento) {

            const consulta = `UPDATE
            documentos
            SET estado_revision_documento = "en revision"
            WHERE id_documento = ? `;

            const [result] = await pool.query(consulta, [id_documento]);

            if (result.affectedRows === 0) {
                return res
                    .status(400)
                    .json({ message: "Error al actualizar el documento" });
            }

            return res.status(200).json({ message: "Documento actualizado con exito" });

        }
        {
            const ruta = req.documentData.rutaBucket;
            const nombre_archivo = req.documentData.fileName;

            const consultaEmpresa = `SELECT id_empresa FROM empresas
            WHERE id_usuario = ?
            ORDER BY id_empresa DESC
            LIMIT 1`;

            const consultaAsesor = `SELECT id_asesor FROM asesores
            WHERE id_usuario = ?
            ORDER BY id_asesor DESC
            LIMIT 1`;

            const [respuestaEmpresa] = await pool.query(consultaEmpresa, [id_usuario]);


            const [respuestaAsesor] = await pool.query(consultaAsesor, [id_usuario]);

            let id_asesor;
            let id_empresa;

            if (respuestaEmpresa.length > 0) {
                id_empresa = respuestaEmpresa[0].id_empresa;
            }

            if (respuestaAsesor.length > 0) {
                id_asesor = respuestaAsesor[0].id_asesor;
            }

            if (!id_empresa && !id_asesor) {
                return res.status(400).json({ message: "No se encontró empresa ni asesor para este usuario" });
            }

            const consultaTieneAutorizacion = `SELECT EXISTS(
            SELECT 1 FROM autorizaciones
            WHERE id_asesor = ? OR id_empresa = ?
            ) AS existe`;

            const [respuestaTieneAutorizacion] = await pool.query(
                consultaTieneAutorizacion, 
                [id_asesor, id_empresa]
            );

            let tipo_tramite;

            if (respuestaTieneAutorizacion[0].existe) {
                tipo_tramite = "reeinscripcion";
            } else {
                tipo_tramite = "inscripcion";
            }

            // opcional: validar que exista al menos una de las dos ids
            if (!id_empresa && !id_asesor) {
                throw Object.assign(
                    new Error("No se encontró empresa ni asesor para el usuario"),
                    { status: 404 },
                );
            }

            // === AQUI: obtengo una conexión del pool y comienzo la transacción ===
            connection = await pool.getConnection();
            await connection.beginTransaction(); // <-- BEGIN TRANSACTION

            const consultaAutorizacion = `INSERT INTO autorizaciones
            (id_empresa, id_asesor, tipo_tramite)
            VALUES (?,?,?)`;

            const [respuestaAutorizacion] = await pool.query(
                consultaAutorizacion, 
                [id_empresa, id_asesor, tipo_tramite]
            );

            if (respuestaAutorizacion.affectedRows === 0) {
                throw Object.assign(new Error(`Error al crear la autorizacion`), {
                    status: 500,
                });
            }

            const id_autorizacion = respuestaAutorizacion.insertId;

            const consultaDocumento = `INSERT INTO documentos
            (id_autorizacion, tipo_documento, estado_revision_documento,
            nombre_documento, link_documento)
            VALUES (?,?,?,?,?)`;

            const [respuestaDocumento] = await connection.query(consultaDocumento, [
                id_autorizacion,
                "habilitacion_municipal_comunal",
                "en revision",
                nombre_archivo,
                ruta,
            ]);

            if (respuestaDocumento.affectedRows === 0) {
                throw Object.assign(new Error(`Erro al crear el documento`), {
                    status: 400,
                });
            }

            // === AQUI: si llegamos hasta acá sin errores hacemos COMMIT ===
            await connection.commit(); // <-- COMMIT
            return res.status(200).json({
                message: "Archivo cargado y registrado correctamente",
            });
        }
    } catch (err) {
        if (connection) await connection.rollback();
        const status = err.status || 500;
        console.error("Error de cargar la Habilitacion Municipal Comunal:", err);
        return res.status(status).json({ message: err.message });
    } finally {
        if (connection) connection.release();
    }
};

module.exports = cargarHabilitacionMunicipalComunal;