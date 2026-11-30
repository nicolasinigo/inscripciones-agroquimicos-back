const pool = require("../../config/db");
const { paginacion } = require("../../utils/paginacion/paginacion");
const fs = require("fs");
const path = require("path");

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
    console.log("Error al traer todos los cursos: " + error);
    return res.status(500).json({
      message: "Error al traer los cursos intentelo de nuevo mas tarde",
    });
  }
};

const get_anios_y_meses = async (req, res) => {
  const current_date = new Date().toISOString().slice(0, 10);

  try {
    const consulta = `SELECT 
      anio,
      JSON_ARRAYAGG(mes) AS meses
    FROM (
    SELECT DISTINCT
    YEAR(fecha_inicio_curso) AS anio,
    MONTH(fecha_inicio_curso) AS mes
    FROM cursos 
    WHERE DATE(fecha_inicio_curso) < ? ) AS t
    GROUP BY anio `;

    const [rows] = await pool.query(consulta, [current_date]);

    return res.status(200).json(rows);
  } catch (error) {
    console.log("Error al traer los años y meses de cursos: " + error);
    return res.status(500).json({
      message:
        "Error al traer los años y meses de cursos, intentelo de nuevo mas tarde",
    });
  }
};

const get_cursos_proximos = async (req, res) => {
  const { nombre, pagina } = req.body;

  // Fecha local en formato YYYY-MM-DD para comparar bien con DATE(fecha_inicio_curso)
  const current_date = new Date().toLocaleDateString("en-CA");

  const paginaActual = Math.max(1, parseInt(pagina, 10) || 1);
  const limite = 10;
  const offset = (paginaActual - 1) * limite;

  try {
    let consultaPaginas = `WITH cursos_filtradas AS (
      SELECT 1
      FROM cursos
      WHERE estado_curso = 1
      AND DATE(fecha_inicio_curso) >= ?`;

    const datos = [current_date];
    const datos2 = [current_date];

    let consulta = `SELECT
        id_curso,
        nombre_curso,
        link_imagen_curso,
        descripcion_curso,
        duracion_curso,
        modalidad_curso,
        DATE_FORMAT(fecha_inicio_curso, '%d/%m/%Y') AS fecha_inicio_curso
      FROM cursos
      WHERE estado_curso = 1
      AND DATE(fecha_inicio_curso) >= ?`;

    if (nombre) {
      consulta += ` AND nombre_curso LIKE ?`;
      consultaPaginas += ` AND nombre_curso LIKE ?`;
      datos.push(`%${nombre}%`);
      datos2.push(`%${nombre}%`);
    }

    consulta += `
      ORDER BY fecha_inicio_curso ASC
      LIMIT ? OFFSET ?`;

    datos.push(limite, offset);

    consultaPaginas += `
      )
      SELECT CEIL(COUNT(*) / ?) AS total_paginas
      FROM cursos_filtradas`;

    datos2.push(limite);

    const [respuesta] = await pool.query(consulta, datos);
    const [resPaginas] = await pool.query(consultaPaginas, datos2);

    const total_paginas = Number(resPaginas[0]?.total_paginas) || 0;
    const { anterior, posterior } = paginacion(offset, total_paginas);

    const data = {
      cursos: respuesta,
      anterior,
      posterior,
    };

    return res.status(200).json(data);
  } catch (error) {
    console.log("Error al traer los cursos proximos a realizarse: " + error);
    return res.status(500).json({
      message:
        "Error al traer los cursos proximos a realizarse, intentelo de nuevo mas tarde",
    });
  }
};

const get_cursos_realizados = async (req, res) => {
  let { anio, mes, nombre, pagina } = req.body;

  const ahora = new Date();
  const anioActual = ahora.getFullYear();
  const current_date = ahora.toLocaleDateString("en-CA");


  // Año por defecto: año actual si viene vacío o inválido
  const anioNum = Number(anio);
  anio = Number.isInteger(anioNum) && anioNum > 0 ? anioNum : anioActual;

  // Mes: solo filtra si viene un número de mes válido (1 a 12)
  const mesNum = Number(mes);
  const tieneMesValido = Number.isInteger(mesNum) && mesNum >= 1 && mesNum <= 12;
  mes = tieneMesValido ? mesNum : "";

  const paginaActual = Math.max(1, parseInt(pagina, 10) || 1);
  const limite = 10;
  const offset = (paginaActual - 1) * limite;

  try {
    let consultaPaginas = `WITH cursos_filtradas AS (
      SELECT 1
      FROM cursos
      WHERE estado_curso = 1
      AND DATE(fecha_inicio_curso) < ?
      AND fecha_inicio_curso >= CONCAT(?, '-03-01')
      AND fecha_inicio_curso < CONCAT(? + 1, '-03-01')`;

    const datos = [current_date, anio, anio];
    const datos2 = [current_date, anio, anio];

    let consulta = `SELECT
        id_curso,
        nombre_curso,
        link_imagen_curso,
        descripcion_curso,
        duracion_curso,
        modalidad_curso,
        DATE_FORMAT(fecha_inicio_curso, '%d/%m/%Y') AS fecha_inicio_curso
      FROM cursos
      WHERE estado_curso = 1
      AND DATE(fecha_inicio_curso) < ?
      AND fecha_inicio_curso >= CONCAT(?, '-03-01')
      AND fecha_inicio_curso < CONCAT(? + 1, '-03-01')`;

    if (tieneMesValido) {
      consulta += ` AND MONTH(fecha_inicio_curso) = ?`;
      consultaPaginas += ` AND MONTH(fecha_inicio_curso) = ?`;
      datos.push(mes);
      datos2.push(mes);
    }

    if (nombre && String(nombre).trim() !== "") {
      consulta += ` AND nombre_curso LIKE ?`;
      consultaPaginas += ` AND nombre_curso LIKE ?`;
      datos.push(`%${String(nombre).trim()}%`);
      datos2.push(`%${String(nombre).trim()}%`);
    }

    consulta += `
      ORDER BY cursos.fecha_inicio_curso DESC
      LIMIT ? OFFSET ?`;

    datos.push(limite, offset);

    consultaPaginas += `
      )
      SELECT CEIL(COUNT(*) / ?) AS total_paginas
      FROM cursos_filtradas`;

    datos2.push(limite);

    const [respuesta] = await pool.query(consulta, datos);
    const [resPaginas] = await pool.query(consultaPaginas, datos2);

    const total_paginas = Number(resPaginas[0]?.total_paginas) || 0;
    const { anterior, posterior } = paginacion(offset, total_paginas);

    const data = {
      cursos: respuesta,
      anterior,
      posterior,
      anio,
      mes,
      pagina: paginaActual,
      total_paginas,
    };

    return res.status(200).json(data);
  } catch (error) {
    console.log("Error al traer los cursos ya realizados: " + error);
    return res.status(500).json({
      message:
        "Error al traer los cursos ya realizados, intentelo de nuevo mas tarde",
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
    descripcion_curso,
    duracion_curso,
    modalidad_curso,
    fecha_inicio_curso,
  } = req.body;

  // Verificar que se haya recibido una imagen
  if (!req.file) {
    return res.status(400).json({
      message: "Debe seleccionar una imagen para el curso",
    });
  }

  const imagenCurso = `/uploads/cursos/${req.file.filename}`;

  let connection;

  try {
    connection = await pool.getConnection();

    await connection.beginTransaction();

    const consulta = `
      INSERT INTO cursos
      (
        nombre_curso,
        link_imagen_curso,
        descripcion_curso,
        duracion_curso,
        modalidad_curso,
        fecha_inicio_curso
      )
      VALUES (?, ?, ?, ?, ?, ?)
    `;

    const [rows] = await connection.query(consulta, [
      nombre_curso,
      imagenCurso,
      descripcion_curso,
      duracion_curso,
      modalidad_curso,
      fecha_inicio_curso,
    ]);

    const id_curso = rows.insertId;

    const consultaMovimiento = `
      INSERT INTO movimientos_empleados
      (
        id_empleado,
        tipo_entidad,
        accion_realizada,
        id_entidad
      )
      VALUES (?, ?, ?, ?)
    `;

    await connection.query(consultaMovimiento, [
      id_empleado,
      "curso",
      `Se creo el curso ${nombre_curso}`,
      id_curso,
    ]);

    await connection.commit();

    return res.status(201).json({
      message: "Curso creado con exito",
      id_curso,
    });

  } catch (error) {
    if (connection) {
      await connection.rollback();
    }

    // Eliminar la imagen si falló la operación
    await fs.promises.unlink(
      path.join(process.cwd(), "uploads", "cursos", req.file.filename)
    ).catch(() => { });

    console.log("Error al crear un curso: " + error);

    return res.status(500).json({
      message: "Error al crear el curso intentelo de nuevo mas tarde",
    });

  } finally {
    if (connection) {
      connection.release();
    }
  }
};

const updateCursos = async (req, res) => {
  const { id } = req.params;

  const {
    id_empleado,
    nombre_curso,
    descripcion_curso,
    duracion_curso,
    modalidad_curso,
    fecha_inicio_curso,
    estado_curso,
  } = req.body;

  let connection;

  try {
    connection = await pool.getConnection();

    await connection.beginTransaction();

    // Buscar el curso actual
    const [cursoActual] = await connection.query(
      `SELECT link_imagen_curso
       FROM cursos
       WHERE id_curso = ?`,
      [id]
    );

    if (cursoActual.length === 0) {
      await connection.rollback();

      // Eliminar la imagen nueva si se había subido
      if (req.file) {
        await fs.promises.unlink(
          path.join(process.cwd(), "uploads", "cursos", req.file.filename)
        ).catch(() => { });
      }

      return res.status(404).json({
        message: "El curso no existe",
      });
    }

    const imagenAnterior = cursoActual[0].link_imagen_curso;

    // Si se seleccionó una imagen nueva, utilizar su ruta.
    // Si no, conservar la imagen anterior.
    const imagenCurso = req.file
      ? `/uploads/cursos/${req.file.filename}`
      : null;

    const consulta = `
      UPDATE cursos
      SET
        nombre_curso = ?,
        link_imagen_curso = COALESCE(?, link_imagen_curso),
        descripcion_curso = ?,
        duracion_curso = ?,
        modalidad_curso = ?,
        fecha_inicio_curso = ?,
        estado_curso = ?
      WHERE id_curso = ?
    `;

    await connection.query(consulta, [
      nombre_curso,
      imagenCurso,
      descripcion_curso,
      duracion_curso,
      modalidad_curso,
      fecha_inicio_curso,
      estado_curso || "1",
      id,
    ]);

    const consultaMovimiento = `
      INSERT INTO movimientos_empleados
      (
        id_empleado,
        tipo_entidad,
        accion_realizada,
        id_entidad
      )
      VALUES (?, ?, ?, ?)
    `;

    await connection.query(consultaMovimiento, [
      id_empleado,
      "curso",
      `Se edito el curso ${nombre_curso}`,
      id,
    ]);

    await connection.commit();

    // Si se reemplazó la imagen, eliminar la anterior
    if (req.file && imagenAnterior) {
      const nombreAnterior = path.basename(imagenAnterior);

      // Evitar eliminar archivos fuera de la carpeta de cursos
      if (
        imagenAnterior.startsWith("/uploads/cursos/") &&
        nombreAnterior === imagenAnterior.split("/").pop()
      ) {
        await fs.promises.unlink(
          path.join(process.cwd(), "uploads", "cursos", nombreAnterior)
        ).catch((error) => {
          console.error("No se pudo eliminar la imagen anterior:", error);
        });
      }
    }

    return res.status(200).json({
      message: "Curso actualizado con exito",
    });

  } catch (error) {
    if (connection) {
      await connection.rollback();
    }

    // Eliminar la imagen nueva si falló la actualización
    if (req.file) {
      await fs.promises.unlink(
        path.join(process.cwd(), "uploads", "cursos", req.file.filename)
      ).catch(() => { });
    }

    console.log("Error al editar el curso: " + error);

    return res.status(500).json({
      message: "Error al editar el curso intentelos de nuevo mas tarde",
    });

  } finally {
    if (connection) {
      connection.release();
    }
  }
};

const handleActivacionCurso = async (req, res) => {
  const { id } = req.params;

  const { estado, id_empleado } = req.body;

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
  get_anios_y_meses,
  get_cursos_proximos,
  get_cursos_realizados,
  getOneCurso,
  createCursos,
  updateCursos,
  handleActivacionCurso,
};
