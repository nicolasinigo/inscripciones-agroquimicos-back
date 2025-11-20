const pool = require("../config/db")
const fs = require("fs");
const path = require("path");
const { PDFDocument, StandardFonts, rgb } = require("pdf-lib");

const getHistorial = async (req, res) => {

    try {
        const { id_usuario } = req.params

        const consulta = `
            select 
	            p.id_pago,
                p.estado_de_pago,
                p.monto_pago,
                p.fecha_creacion_pago
            from pagos p 
            join usuarios u on p.id_usuario=u.id_usuario
            where u.id_usuario=? and p.estado_de_pago="aprobado"
            order by p.fecha_creacion_pago desc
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