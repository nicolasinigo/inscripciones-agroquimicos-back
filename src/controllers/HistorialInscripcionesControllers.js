const pool = require("../config/db");
const { paginacion } = require("../utils/paginacion/paginacion");

const getAniosHistorial = async (req, res) => {
  const { id_usuario } = req.params;

  const { pagina } = req.body;

  let offset;

  if (pagina === 0) {
    offset = pagina;
  } else {
    offset = (pagina - 1) * 2;
  }

  try {
    const consultaPaginas = `
    WITH anios_filtrados AS (
    SELECT DISTINCT
      YEAR(p.fecha_creacion_pago) AS anio
    FROM pagos p 
    JOIN usuarios u ON p.id_usuario = u.id_usuario
    JOIN empresas e ON e.id_usuario = u.id_usuario
    JOIN asesor_empresa ae ON ae.id_empresa = e.id_empresa
    JOIN asesores a ON a.id_asesor = ae.id_asesor
    WHERE u.id_usuario = ?
    AND p.estado_de_pago = 'aprobado'
	  AND YEAR(p.fecha_creacion_pago) = YEAR(e.fecha_creacion_empresa)
    ORDER BY anio DESC)
    SELECT
      CEIL(COUNT(*) / 2) AS total_paginas
    FROM anios_filtrados`;

    const datos = [id_usuario];

    let consulta = `
    SELECT DISTINCT
      YEAR(p.fecha_creacion_pago) AS anio
    FROM pagos p 
    JOIN usuarios u ON p.id_usuario = u.id_usuario
    JOIN empresas e ON e.id_usuario = u.id_usuario
    JOIN asesor_empresa ae ON ae.id_empresa = e.id_empresa
    JOIN asesores a ON a.id_asesor = ae.id_asesor
    WHERE u.id_usuario = ?
    AND p.estado_de_pago = 'aprobado'
	  AND YEAR(p.fecha_creacion_pago) = YEAR(e.fecha_creacion_empresa)
    ORDER BY anio DESC`;

    if (offset != 0) {
      consulta += `
      LIMIT 2 OFFSET ?
      `;
      datos.push(offset || 0);
    }

    const [respuesta] = await pool.query(consulta, datos);

    const [resPaginas] = await pool.query(consultaPaginas, [id_usuario]);

    const total_paginas = resPaginas[0].total_paginas;

    let anterior;
    let posterior;

    if (offset === 0) {
      anterior = false;
    } else if (offset > 0) {
      anterior = true;
    }

    if ((total_paginas - 1) * 2 > offset) {
      posterior = true;
    } else if (
      offset > (total_paginas - 1) * 2 ||
      offset === (total_paginas - 1) * 2
    ) {
      posterior = false;
    }

    let data = {
      anios: respuesta,
      anterior,
      posterior,
    };

    console.log(data);

    return res.status(200).json(data);
  } catch (error) {
    console.log(
      "Error al traer todos los años para mostrar en el historial: " + error
    );
    return res.status(500).json({
      message:
        "Error al traer todos los años para mostrar, intetelo de nuevo mas tarde",
    });
  }
};

const getHistorial = async (req, res) => {
  try {
    const { id_usuario } = req.params;

    let { anio } = req.body;

    let consulta = `
  SELECT 
      YEAR(p.fecha_creacion_pago) AS anio,
      ae.id_asesor,
      a.nombre_y_apellido_asesor AS nombre_asesor
    FROM pagos p 
    JOIN usuarios u ON p.id_usuario = u.id_usuario
    JOIN empresas e ON e.id_usuario = u.id_usuario
    JOIN asesor_empresa ae ON ae.id_empresa = e.id_empresa
    JOIN asesores a ON a.id_asesor = ae.id_asesor
    WHERE u.id_usuario = ?
    AND p.estado_de_pago = 'aprobado'
	  AND YEAR(p.fecha_creacion_pago) = YEAR(e.fecha_creacion_empresa)`;

    if (anio) {
      consulta = consulta + ` AND YEAR(p.fecha_creacion_pago) = ?`;
    } else if (!anio) {
      const current_year = new Date().getFullYear();
      consulta =
        consulta +
        `AND (
        YEAR(p.fecha_creacion_pago) = ${current_year}
        OR YEAR(p.fecha_creacion_pago) = ${current_year - 1}
        )`;
    }

    consulta = consulta + ` ORDER BY p.fecha_creacion_pago DESC`;

    const [rows] = await pool.query(consulta, [id_usuario, anio]);

    // if (rows.length === 0) {
    //   return res.status(404).json({
    //     message: "No se encontraron inscripciones para este usuario",
    //   });
    // }

    return res.status(200).json(rows);
  } catch (error) {
    console.log("Error al traer el historial de inscripciones: ", error);
    return res.status(500).json({
      message:
        "Error al traer el historial de inscripciones, intentalo de nuevo mas tarde",
    });
  }
};

module.exports = { getAniosHistorial, getHistorial };
