const pool = require("../../config/db");

const getDocumentos = async (req, res) => {
  const { id_entidad, tipo, anio } = req.body;

  console.log("entre a get documentos");

  try {
    let consulta;

    if (tipo === "comercializadora" || tipo === "aplicadora") {
      consulta = `
        SELECT
          d.id_documento,
          d.tipo_documento,
          d.nombre_documento,
          d.comentario_documento
        FROM documentos d
        JOIN autorizaciones a ON d.id_autorizacion = a.id_autorizacion
        JOIN empresas e ON e.id_empresa = a.id_empresa
        WHERE e.id_empresa = ?
        AND YEAR(d.fecha_creacion_documento) = ?`;
    }

    if (tipo === "asesor") {
      consulta = `
    SELECT
        d.id_docuemnto,
        d.tipo_documento,
        d.nombre_documento,
        d.comentario_documento
    FROM documentos d
    JOIN autorizaciones a ON d.id_autorizacion = a.id_autorizacion
    JOIN asesores a ON a.id_asesor = a.id_asesor
    WHERE a.id_asesor = ?
    AND YEAR(d.fecha_creacion_documento) = ?`;
    }

    if (!tipo) {
      console.log("Tipo de entidad invalido");

      return res.status(400).json({
        message: "Error al traer documentos intentelo de nuevo mas tarde",
      });
    }

    const [rows] = await pool.query(consulta, [id_entidad, anio]);

    if (rows.length === 0) {
      return res.status(404).json({
        messaeg: "No se encontraron documentos para el año seleccionado",
      });
    }

    console.log(rows);

    return res.status(200).json(rows);
  } catch (error) {
    console.log("Error al traer todos los documentos por año: " + error);
    return res.status(500).json({
      message:
        "Error al traer todos los documentos, intentelo de nuevo mas tarde",
    });
  }
};

module.exports = { getDocumentos };
