const pool = require("../config/db");

const getCursos = async (req, res) => {
  try {
    const consulta = `SELECT 
              nombre_curso,
              link_imagen_curso,
              descripcion_curso,
              duracion_curso,
              modalidad_curso,
              fecha_inicio_curso
               FROM cursos`;

    const [respuesta] = await pool.query(consulta);

    if (respuesta.length === 0) {
      return res
        .status(404)
        .json({ message: "No se encuentran cursos disponibles" });
    }

    return res.status(200).json(respuesta[0]);
  } catch (error) {
    console.log("Error: " + error);
    return res
      .status(500)
      .json({
        message: "Error al traer los cursos intentelo de nuevo mas tarde",
      });
  }
};

module.exports = {
  getCursos,
};
