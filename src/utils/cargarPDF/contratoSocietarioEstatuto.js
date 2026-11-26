const pool = require("../../config/db");
const path = require("path");
const fs = require("fs");

const cargarContratoSocietarioEstatuto = async (req, res) => {
    const { id_usuario } = req.params;
    const id_documento = req.headers["x-id_documento"];

    let connection;

    try {
        if (!req.file) {
            throw Object.assign(new Error("No se recibio ningun archivo"), {
                status: 400,
            });
        }

        if (!req.documentData) {
            throw Object.assign(
                new Error("Faltan datos del archivo procesado por el middleware"),
                { status: 500 }
            );
        }

        const nombre_archivo = req.documentData.fileName;
        const ruta = req.documentData.rutaBucket;
        const oldLinkDocumento = req.documentData.oldLinkDocumento;

        // Caso 1: Reemplazo / actualización de un documento existente
        if (id_documento) {
            const consulta = `UPDATE documentos
            SET estado_revision_documento = "en revision",
                nombre_documento = ?,
                link_documento = ?
            WHERE id_documento = ?`;

            const [result] = await pool.query(consulta, [
                nombre_archivo,
                ruta,
                id_documento,
            ]);

            if (result.affectedRows === 0) {
                return res
                    .status(400)
                    .json({ message: "Error al actualizar el documento" });
            }

            const tipoDocumento = req.body?.tipo || req.headers["x-tipo"];

            if (oldLinkDocumento && tipoDocumento !== "comprobante") {
                const baseDocumentos = path.join(__dirname, "..", "..", "documentos");
                const rutaNueva = path.join(baseDocumentos, ruta);

                const candidatos = [
                    path.join(baseDocumentos, oldLinkDocumento.replace(/^[/\\]+/, "")),
                    path.join(
                        baseDocumentos,
                        "contrato_societario_estatuto",
                        path.basename(oldLinkDocumento)
                    ),
                ];

                for (const candidata of candidatos) {
                    if (
                        path.resolve(candidata) !== path.resolve(rutaNueva) &&
                        fs.existsSync(candidata)
                    ) {
                        try {
                            fs.unlinkSync(candidata);
                        } catch (unlinkErr) {
                            console.error("No se pudo eliminar el archivo anterior:", unlinkErr);
                        }
                        break;
                    }
                }
            }

            return res.status(200).json({ message: "Documento actualizado con exito" });
        }

        // Caso 2: Alta nueva de autorización y documento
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

        const id_empresa = respuestaEmpresa.length > 0 ? respuestaEmpresa[0].id_empresa : null;
        const id_asesor = respuestaAsesor.length > 0 ? respuestaAsesor[0].id_asesor : null;

        if (!id_empresa && !id_asesor) {
            return res
                .status(400)
                .json({ message: "No se encontró empresa ni asesor para este usuario" });
        }

        const consultaTieneAutorizacion = `SELECT EXISTS(
        SELECT 1 FROM autorizaciones
        WHERE id_asesor = ? OR id_empresa = ?
        ) AS existe`;

        const [respuestaTieneAutorizacion] = await pool.query(
            consultaTieneAutorizacion,
            [id_asesor, id_empresa]
        );

        const tipo_tramite = respuestaTieneAutorizacion[0].existe
            ? "reeinscripcion"
            : "inscripcion";

        connection = await pool.getConnection();
        await connection.beginTransaction();

        // Buscar autorización existente de este año calendario (por empresa o asesor)
        const consultaAutorizacionAnual = `
      SELECT id_autorizacion
      FROM autorizaciones
      WHERE (
        (? IS NOT NULL AND id_empresa = ?)
        OR (? IS NOT NULL AND id_asesor = ?)
      )
        AND fecha_creacion_autorizacion >= MAKEDATE(YEAR(CURDATE()), 1)
        AND fecha_creacion_autorizacion < MAKEDATE(YEAR(CURDATE()) + 1, 1)
      ORDER BY id_autorizacion DESC
      LIMIT 1
    `;

        const [rowsAutorizacionAnual] = await connection.query(
            consultaAutorizacionAnual,
            [id_empresa, id_empresa, id_asesor, id_asesor],
        );

        let id_autorizacion;

        if (rowsAutorizacionAnual.length > 0) {
            id_autorizacion = rowsAutorizacionAnual[0].id_autorizacion;
        } else {
            const consultaAutorizacion = `
        INSERT INTO autorizaciones (id_empresa, id_asesor, tipo_tramite)
        VALUES (?, ?, ?)
      `;

            const [respuestaAutorizacion] = await connection.query(
                consultaAutorizacion,
                [id_empresa, id_asesor, tipo_tramite],
            );

            if (respuestaAutorizacion.affectedRows === 0) {
                throw Object.assign(new Error("Error al crear la autorizacion"), {
                    status: 500,
                });
            }

            id_autorizacion = respuestaAutorizacion.insertId;
        }

        const consultaDocumento = `INSERT INTO documentos
        (id_autorizacion, tipo_documento, estado_revision_documento,
        nombre_documento, link_documento)
        VALUES (?,?,?,?,?)`;

        const [respuestaDocumento] = await connection.query(consultaDocumento, [
            id_autorizacion,
            "contrato_societario_estatuto",
            "en revision",
            nombre_archivo,
            ruta,
        ]);

        if (respuestaDocumento.affectedRows === 0) {
            throw Object.assign(new Error("Error al crear el documento"), {
                status: 400,
            });
        }

        await connection.commit();
        return res.status(200).json({
            message: "Archivo cargado y registrado correctamente",
        });
    } catch (err) {
        if (connection) await connection.rollback();
        const status = err.status || 500;
        console.error("Error de cargar Contrato Societario o estatuto:", err);
        return res.status(status).json({ message: err.message });
    } finally {
        if (connection) connection.release();
    }
};

module.exports = cargarContratoSocietarioEstatuto;