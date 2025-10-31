const conexion = require("../config/db");
const path = require("path");

// Controlador para descargar el certificado de un asesor
const descargarCertificadoAsesor = (req, res) => {
    const { id_asesor } = req.params;

    const consulta = `select 
        link_documento 
    from documentos d
	join autorizaciones a on d.id_autorizacion=a.id_autorizacion
    join asesores ase on a.id_asesor=ase.id_asesor
    where ase.id_asesor=?`;

    conexion.query(consulta, [id_asesor], (err, results) => {
        if (err) {
            console.error("Error al descargar el certificado:", err);
            return res.status(500).json({ mensaje: "Error del servidor" });
        } else if (results.length === 0) {
            return res.status(404).json({ mensaje: "Agroquímico no encontrado" });
        }
        //el documento guardado en la carpeta src
        const rutaArchivo = path.join(__dirname, "..", results[0].link_documento); 
        res.download(rutaArchivo);
    });

}

// Controlador para descargar el certificado de una empresa
const descargarCertificadoEmpresa = (req, res) => {
    const { id_empresa } = req.params;

    const consulta = `select 
        link_documento 
    from documentos d
	join autorizaciones a on d.id_autorizacion=a.id_autorizacion
    join empresas e on a.id_empresa=e.id_empresa
    where e.id_empresa=?;`;

    conexion.query(consulta, [id_empresa], (err, results) => {
        if (err) {
            console.error("Error al descargar el certificado:", err);
            return res.status(500).json({ mensaje: "Error del servidor" });
        } else if (results.length === 0) {
            return res.status(404).json({ mensaje: "Agroquímico no encontrado" });
        }
        
        //el documento guardado en la carpeta src
        const rutaArchivo = path.join(__dirname, "..", results[0].link_documento);
        res.download(rutaArchivo);
        console.log(rutaArchivo);
    });

}

module.exports = {
    descargarCertificadoAsesor,
    descargarCertificadoEmpresa
};