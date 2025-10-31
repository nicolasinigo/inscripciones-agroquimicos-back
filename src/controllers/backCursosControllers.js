const conexion = require("../config/db");

const getCursos = (req, res) => {
    const consulta = `SELECT 
        nombre_curso,
        link_imagen_curso,
        descripcion_curso,
        duracion_curso,
        modalidad_curso,
        fecha_inicio_curso
         FROM cursos`;

    conexion.query(consulta, (error, resultados) => {
        if (error) {
            return res.status(500).json({ mensaje: "Error al obtener los cursos", error });
        }
        res.status(200).json(resultados);
    });
}

module.exports = {
    getCursos,
};