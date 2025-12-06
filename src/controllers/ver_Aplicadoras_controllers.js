const pool = require("../config/db");

// consulta para traer todas las empresas aplicadoras inscriptas
const getAplicadorasAutorizadasEsteAnio = async (req, res) => {
  try {
    const consulta = `WITH empresas_ordenadas AS (
  SELECT e.*,
  ROW_NUMBER() OVER (PARTITION BY e.id_usuario ORDER BY e.fecha_creacion_empresa DESC) AS rn
  FROM empresas e
  WHERE e.tipo_empresa = 'aplicadora')
  SELECT
  eo.id_empresa,
  eo.nombre_empresa AS nombre,
  eo.tipo_empresa AS tipo,
  eo.subtipo_empresa AS categorias
  FROM empresas_ordenadas eo
  JOIN pagos p ON eo.id_usuario = p.id_usuario
  WHERE p.estado_de_pago = 'aprobado'
  AND eo.rn = 1
  ORDER BY eo.nombre_empresa`;

    const [respuesta] = await pool.query(consulta);

    if (respuesta.length === 0) {
      return res.status(404).json({
        message: "No se encontraron empresas aplicadoras inscriptas este año",
      });
    }

    return res.status(200).json(respuesta);
  } catch (error) {
    console.log("Error: " + error);
    return res.status(500).json({
      message:
        "Error al traer las empresas aplicadoras inscriptas este año, intentalo de nuevo mas tarde",
    });
  }
};

//Consulta para traer empresas no inscriptas
const getAplicadorasAutorizadasaniosanteriores = async (req, res) => {
  try {
    const consulta = `WITH empresas_ordenadas AS (
  SELECT
    e.*,
    ROW_NUMBER() OVER (
      PARTITION BY e.id_usuario
      ORDER BY e.fecha_creacion_empresa DESC, e.id_empresa DESC
    ) AS rn
  FROM empresas e
  WHERE e.tipo_empresa = 'aplicadora'
)
SELECT
  eo.id_empresa,
  eo.nombre_empresa AS nombre,
  eo.tipo_empresa AS tipo,
  eo.subtipo_empresa AS categoria,
  eo.fecha_creacion_empresa
FROM empresas_ordenadas eo
WHERE eo.rn = 1
  -- Mostrar si NO existe un pago APROBADO para ese id_usuario
  AND NOT EXISTS (
    SELECT 1
    FROM pagos p
    WHERE p.id_usuario = eo.id_usuario
      AND p.estado_de_pago = 'aprobado'
  )
ORDER BY eo.nombre_empresa;
`;

    const [respuesta] = await pool.query(consulta);

    if (respuesta.length === 0) {
      return res.status(404).json({
        message:
          "No se encontraron empresas aplicadoras no inscriptas este año",
      });
    }

    return res.status(200).json(respuesta);
  } catch (error) {
    console.log("Error: " + error);
    return res.status(500).json({
      message:
        "Error al traer todas las empresas aplicadoras no inscriptas este año intentalo de nuevo mas tarde",
    });
  }
};

module.exports = {
  getAplicadorasAutorizadasEsteAnio,
  getAplicadorasAutorizadasaniosanteriores,
};
