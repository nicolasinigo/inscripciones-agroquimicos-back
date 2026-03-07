const pool = require("../../config/db");

//Funcion para traer todos los documentos por año
const getDocumentos = async (req, res) => {
  const { id_entidad, tipo, anio } = req.body;

  try {
    let consulta;
    let consultaAño;

    if (
      tipo === "comercializadora" ||
      tipo === "aplicadora" ||
      tipo === "empresa"
    ) {
      consulta = `
          SELECT *
FROM (
    SELECT 
	  u.nombre_usuario,
      d.nombre_documento,
      d.id_documento,
      DATE_FORMAT(me.fecha_creacion_movimiento_empleado, '%d/%m/%Y %H:%i') AS fecha_creacion,
      d.tipo_documento,
        ROW_NUMBER() OVER (
            PARTITION BY d.tipo_documento
            ORDER BY me.fecha_creacion_movimiento_empleado DESC
        ) AS rn
    FROM empresas e
    JOIN autorizaciones a ON a.id_empresa = e.id_empresa
    JOIN documentos d ON d.id_autorizacion = a.id_autorizacion
    JOIN movimientos_empleados me 
        ON me.id_entidad = d.id_documento
        AND me.tipo_entidad IN ("documento","comprobante")
	JOIN usuarios u ON u.id_usuario = me.id_empleado
    WHERE e.id_empresa = ?
    AND YEAR(d.fecha_creacion_documento) = ?
) t
WHERE rn = 1`;

      consultaAño = `
      SELECT
      YEAR(d.fecha_creacion_documento) AS anio
      FROM documentos d
      JOIN autorizaciones a ON a.id_autorizacion = d.id_autorizacion
      JOIN empresas e ON e.id_empresa = a.id_empresa
      WHERE e.id_empresa = ?`;
    }

    if (tipo === "asesor") {
      consulta = `
   SELECT *
FROM (
    SELECT 
	  u.nombre_usuario,
      d.nombre_documento,
      d.id_documento,
      DATE_FORMAT(me.fecha_creacion_movimiento_empleado, '%d/%m/%Y %H:%i') AS fecha_creacion,
      d.tipo_documento,
        ROW_NUMBER() OVER (
            PARTITION BY d.tipo_documento
            ORDER BY me.fecha_creacion_movimiento_empleado DESC
        ) AS rn
    FROM asesores a
    JOIN autorizaciones au ON au.id_asesor = a.id_asesor
    JOIN documentos d ON d.id_autorizacion = au.id_autorizacion
    JOIN movimientos_empleados me 
        ON me.id_entidad = d.id_documento
        AND me.tipo_entidad IN ("documento","comprobante")
	JOIN usuarios u ON u.id_usuario = me.id_empleado
    WHERE a.id_asesor = ?
    AND YEAR(d.fecha_creacion_documento) = ?
) t
WHERE rn = 1`;

      consultaAño = `
SELECT
      YEAR(d.fecha_creacion_documento) AS anio
      FROM documentos d
      JOIN autorizaciones au ON au.id_autorizacion = d.id_autorizacion
      JOIN asesores a ON a.id_asesor = au.id_asesor
      WHERE a.id_asesor = ?`;
    }

    if (!tipo) {
      return res.status(400).json({
        message: "Error al traer documentos intentelo de nuevo mas tarde",
      });
    }

    const [rowsAnio] = await pool.query(consultaAño, [id_entidad]);

    let anio2 = rowsAnio[0].anio;
    console.log("año: " + anio2);

    const [rows] = await pool.query(consulta, [id_entidad, anio2]);

    if (rows.length === 0) {
      return res.status(404).json({
        messaeg: "No se encontraron documentos para el año seleccionado",
      });
    }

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
