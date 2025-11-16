const conextion = require("../config/db")
const fs = require("fs");
const path = require("path");
const { PDFDocument, StandardFonts, rgb } = require("pdf-lib");

const getHistorial = (req, res) => {
    console.log("entre")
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

    conextion.query(consulta, [id_usuario], (error, result) => {
        if (error) return res.status(500).json({ message: "error al traer el historial" })

        if (result.length === 0) return res.status(404).json({ message: "usuario no encontrado" })

        res.status(200).json(result)
    });
}

module.exports = {
    getHistorial
}