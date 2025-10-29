const coneccion = require('../config/db');

const getEmpresasDocumentosRevision = (req, res) => {
    const consulta = `
        SELECT 
            e.nombre_empresa,
            d.fecha_creacion_documento AS fecha,
            d.id_documento
        FROM documentos d
        JOIN autorizaciones a ON d.id_autorizacion = a.id_autorizacion
        JOIN empresas e ON a.id_empresa = e.id_empresa
        WHERE d.estado_revision_documento = 'en revision';`

    coneccion.query(consulta, (error, resultados) => {
        if (error) {
            return res.status(500).json({ mensaje: 'Error en el servidor', error });
        } else if (resultados.length === 0) {
            return res.status(404).json({ mensaje: 'No hay empresas con documentos en revisión' });
        }
        res.status(200).json({ empresas: resultados });
    });
}

const getEmpresasComprobantesRevision = (req, res) => {
    const consulta = `
        SELECT 
            e.nombre_empresa,
            d.fecha_creacion_documento AS fecha,
            c.id_comprobante
        FROM documentos d
        JOIN autorizaciones a ON d.id_autorizacion = a.id_autorizacion
        JOIN empresas e ON a.id_empresa = e.id_empresa
        join comprobantes c On d.id_documento=c.id_documento
        WHERE d.estado_revision_documento = 'en revision';`

    coneccion.query(consulta, (error, resultados) => {
        if (error) {
            return res.status(500).json({ mensaje: 'Error en el servidor', error });
        } else if (resultados.length === 0) {
            return res.status(404).json({ mensaje: 'No hay empresas con comprobantes en revisión' });
        }
        res.status(200).json({ empresas: resultados });
    });
}

const getDocumentosEmpresa = (req, res) => {
    const { id } = req.params;
    const consulta = `SELECT
	    e.nombre_empresa,
	    d.fecha_creacion_documento AS fecha,
        d.tipo_documento,
        d.nombre_documento,
        d.estado_revision_documento,
        d.link_documento,
        d.id_documento
    FROM documentos d
    JOIN autorizaciones a ON d.id_autorizacion = a.id_autorizacion        
    JOIN empresas e ON a.id_empresa = e.id_empresa
    WHERE e.id_empresa=?;`

    coneccion.query(consulta, [id], (error, resultados) => {
        if (error) {
            return res.status(500).json({ mensaje: 'Error en el servidor', error });
        } else if (resultados.length === 0) {
            return res.status(404).json({ mensaje: 'No se encontraron documentos para la empresa proporcionada' });
        }
        res.status(200).json({ documentos: resultados });
    });
}

const getComprobantesEmpresa = (req, res) => {
    const { id } = req.params;
    const consulta = `SELECT
        e.nombre_empresa,
        c.fecha_creacion_comprobante AS fecha,
        d.tipo_documento,
        d.estado_revision_documento,
        d.link_documento,
        c.monto_comprobante,
        c.fecha_vencimiento_comprobante,
        d.id_documento
    FROM comprobantes c
    JOIN documentos d ON c.id_documento = d.id_documento
    JOIN autorizaciones a ON d.id_autorizacion = a.id_autorizacion
    JOIN empresas e ON a.id_empresa = e.id_empresa
    WHERE e.id_empresa=1;`

    coneccion.query(consulta, [id], (error, resultados) => {
        if (error) {
            return res.status(500).json({ mensaje: 'Error en el servidor', error });
        } else if (resultados.length === 0) {
            return res.status(404).json({ mensaje: 'No se encontraron comprobantes para la empresa proporcionada' });
        }
        res.status(200).json({ comprobantes: resultados });
    });
}

const updateEstadoDocumento = (req, res) => {
    const { id } = req.params;
    const { nuevoEstado } = req.body;

    const consulta = `UPDATE documentos SET estado_revision_documento = ? WHERE id_documento = ?`;  

    coneccion.query(consulta, [nuevoEstado, id], (error, resultados) => {
        if (error) {
            return res.status(500).json({ mensaje: 'Error en el servidor', error });
        } else if (resultados.affectedRows === 0) {
            return res.status(404).json({ mensaje: 'No se encontró el documento para actualizar' });
        }   
        res.status(200).json({ mensaje: 'Estado del documento actualizado correctamente' });
    });
}

module.exports = {
    getEmpresasDocumentosRevision,
    getEmpresasComprobantesRevision,
    getDocumentosEmpresa,
    getComprobantesEmpresa,
    updateEstadoDocumento
};