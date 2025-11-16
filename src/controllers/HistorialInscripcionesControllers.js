const pool = require("../config/db")
const fs = require("fs");
const path = require("path");
const { PDFDocument, StandardFonts, rgb } = require("pdf-lib");

const getHistorial = async (req, res) => {

    try {
        const { id_usuario } = req.params

        const consulta = `
            select
                au.id_autorizacion, 
                au.fecha_creacion_autorizacion
            from usuarios u 
            join empresas e on e.id_usuario=e.id_usuario
            join autorizaciones au on au.id_empresa=e.id_empresa
            where u.id_usuario=?
            order by au.fecha_creacion_autorizacion desc
        `

        const response = await pool.query(consulta, [id_usuario]);
        if (response[0].length === 0) {
            return res.status(404).json({ message: "No se encontraron inscripciones para este usuario" })
        }
        return res.status(200).json(response[0])

    } catch (error) {
        console.log("Error: " + error);
        return res.status(500).json({
            message: "Error al traer el historial de inscripciones, intentalo de nuevo mas tarde"
        });
    }


}

module.exports = {
    getHistorial
}