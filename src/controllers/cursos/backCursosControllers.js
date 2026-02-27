const pool = require("../../config/db");

const getCursos = async (req, res) => {
  try {
    const consulta = `SELECT 
              id_curso,
              nombre_curso,
              link_imagen_curso,
              descripcion_curso,
              duracion_curso,
              modalidad_curso,
              DATE_FORMAT(fecha_inicio_curso, '%d/%m/%Y') AS fecha_inicio_curso
               FROM cursos
               WHERE estado_curso = 1`;

    const [respuesta] = await pool.query(consulta);

    // if (respuesta.length === 0) {
    //   return res
    //     .status(404)
    //     .json({ message: "No se encuentran cursos disponibles" });
    // }

    return res.status(200).json(respuesta);
  } catch (error) {
    console.log("Error: " + error);
    return res.status(500).json({
      message: "Error al traer los cursos intentelo de nuevo mas tarde",
    });
  }
};

const getOneCurso = async (req, res) => {
  const { id } = req.params;

  try {
    const consulta = `
    SELECT 
      id_curso,
      nombre_curso,
      link_imagen_curso,
      descripcion_curso,
      duracion_curso,
      modalidad_curso,
DATE_FORMAT(fecha_inicio_curso, '%Y-%m-%d') AS fecha_inicio_curso
    FROM cursos
    WHERE id_curso = ?
    AND estado_curso = 1`;

    const [rows] = await pool.query(consulta, [id]);

    if (rows.length === 0) {
      return res.status(404).json({ message: "No se encontro el curso" });
    }

    return res.status(200).json(rows[0]);
  } catch (error) {
    console.log("Error al traer un curso: " + error);
    return res.status(500).json({
      message: "Error al traer un curso intentelo de nuevo mas tarde",
    });
  }
};

const createCursos = async (req, res) => {
  const {
    id_empleado,
    nombre_curso,
    link_imagen_curso,
    descripcion_curso,
    duracion_curso,
    modalidad_curso,
    fecha_inicio_curso,
  } = req.body;

  try {
    const consulta = `
    INSERT INTO cursos
    (nombre_curso,link_imagen_curso,descripcion_curso,duracion_curso,modalidad_curso,fecha_inicio_curso)
    VALUES
    (?,?,?,?,?,?)`;

    const [rows] = await pool.query(consulta, [
      nombre_curso,
      link_imagen_curso,
      descripcion_curso,
      duracion_curso,
      modalidad_curso,
      fecha_inicio_curso,
    ]);

    const id_curso = rows.insertId;

    const consultaMovimiento = `INSERT INTO movimientos_empleados(
    id_empleado,
    tipo_entidad,
    accion_realizada,
    id_entidad
    ) VALUES (?,?,?,?)`;

    const [rowsMovimiento] = await pool.query(consultaMovimiento, [
      id_empleado,
      "curso",
      `Se creo el curso ${nombre_curso}`,
      id_curso,
    ]);

    if (rowsMovimiento.affectedRows === 0) {
      return res
        .status(400)
        .json({ message: "Error al crear el movimiento del curso" });
    }

    if (rows.affectedRows > 0) {
      return res.status(201).json({ message: "Curso creado con exito" });
    }
  } catch (error) {
    console.log("Error al crear un curso: " + error);
    return res.status(500).json({
      message: "Error al crear el curso intentelos de nuevo mas tarde",
    });
  }
};

const updateCursos = async (req, res) => {
  const { id } = req.params;

  const {
    id_empleado,
    nombre_curso,
    link_imagen_curso,
    descripcion_curso,
    duracion_curso,
    modalidad_curso,
    fecha_inicio_curso,
    estado_curso,
  } = req.body;

  try {
    const consulta = `UPDATE cursos
    set nombre_curso = ?,
     link_imagen_curso = ?,
     descripcion_curso = ?,
     duracion_curso = ?,
     modalidad_curso = ?,
     fecha_inicio_curso = ?,
     estado_curso = ?
    WHERE id_curso = ?`;

    const [rows] = await pool.query(consulta, [
      nombre_curso,
      link_imagen_curso,
      descripcion_curso,
      duracion_curso,
      modalidad_curso,
      fecha_inicio_curso,
      estado_curso || "",
      id,
    ]);

    const consultaMovimiento = `INSERT INTO movimientos_empleados(
    id_empleado,
    tipo_entidad,
    accion_realizada,
    id_entidad
    ) VALUES (?,?,?,?)`;

    const [rowsMovimiento] = await pool.query(consultaMovimiento, [
      id_empleado,
      "curso",
      `Se edito el curso ${nombre_curso}`,
      id,
    ]);

    if (rowsMovimiento.affectedRows === 0) {
      return res
        .status(400)
        .json({ message: "Error al crear el movimiento del curso" });
    }

    if (rows.affectedRows > 0) {
      return res.status(200).json({ message: "Curso actualizado con exito" });
    }
  } catch (error) {
    console.log("Error al editar el curso: " + error);
    return res.status(500).json({
      message: "Error al editar el curso intentelo de nuevo mas tarde",
    });
  }
};

const handleActivacionCurso = async (req, res) => {
  const { id } = req.params;

  const { estado, id_empleado } = req.body;

  console.log("estado: " + estado);

  try {
    const consultaNombre = `SELECT
    nombre_curso
    FROM cursos
    WHERE id_curso = ?`;

    const [rowsNombre] = await pool.query(consultaNombre, [id]);

    const nombre_curso = rowsNombre[0].nombre_curso;

    const consulta = `UPDATE cursos
      set estado_curso = ?
      WHERE id_curso = ?`;

    const [rows] = await pool.query(consulta, [estado, id]);

    const consultaMovimiento = `INSERT INTO movimientos_empleados(
    id_empleado,
    tipo_entidad,
    accion_realizada,
    id_entidad
    ) VALUES (?,?,?,?)`;

    let accion;

    if (estado === 1) {
      accion = "activo";
    } else if (estado === 0) {
      accion = "desactivo";
    }

    const [rowsMovimiento] = await pool.query(consultaMovimiento, [
      id_empleado,
      "curso",
      `Se ${accion} el curso ${nombre_curso}`,
      id,
    ]);

    if (rowsMovimiento.affectedRows === 0) {
      return res
        .status(400)
        .json({ message: "Error al crear el movimiento del curso" });
    }

    if (rows.affectedRows > 0) {
      return res.status(200).json({ message: "Curso eliminado con exito" });
    }
  } catch (error) {
    console.log("Error al eliminar el curso: " + error);
    return res.status(500).json({
      message: "Error al eliminar el curso intentelo de nuevo mas tarde",
    });
  }
};

module.exports = {
  getCursos,
  getOneCurso,
  createCursos,
  updateCursos,
  handleActivacionCurso,
};
