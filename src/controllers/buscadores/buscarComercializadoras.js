const pool = require("../../config/db");

const buscarComercializadoras = async (req, res) => {
  const { nombre } = req.body;

  try {
    const consultaInscriptas = `
        WITH empresas_ordenadas AS (
        SELECT e.*,
        ROW_NUMBER() OVER (PARTITION BY e.id_usuario ORDER BY e.fecha_creacion_empresa DESC) AS rn
        FROM empresas e
        WHERE e.tipo_empresa = 'comercializadora')
        SELECT
            eo.id_empresa,
            eo.nombre_empresa AS nombre,
            eo.tipo_empresa AS tipo,
            eo.subtipo_empresa AS categorias
        FROM empresas_ordenadas eo
        JOIN pagos p ON eo.id_usuario = p.id_usuario
        WHERE p.estado_de_pago = 'aprobado'
        AND eo.rn = 1
        AND eo.nombre_empresa LIKE ? 
        ORDER BY eo.nombre_empresa`;

    const consultaNoInscriptas = `
        WITH empresas_ordenadas AS (
        SELECT e.*,
        ROW_NUMBER() OVER (
        PARTITION BY e.id_usuario
        ORDER BY e.fecha_creacion_empresa DESC, e.id_empresa DESC
        ) AS rn
        FROM empresas e
        WHERE e.tipo_empresa = 'comercializadora')
        SELECT
            eo.id_empresa,
            eo.nombre_empresa AS nombre,
            eo.tipo_empresa AS tipo,
            eo.subtipo_empresa AS categoria
        FROM empresas_ordenadas eo
        LEFT JOIN pagos p ON eo.id_usuario = p.id_usuario
        WHERE (p.estado_de_pago IS NULL OR p.estado_de_pago !="aprobado")
        AND eo.rn = 1
        AND eo.nombre_empresa LIKE ? 
        ORDER BY eo.nombre_empresa`;

    const [resInscriptas] = await pool.query(consultaInscriptas, [
      `%${nombre}%`,
    ]);

    const [resNoInscriptas] = await pool.query(consultaNoInscriptas, [
      `%${nombre}%`,
    ]);

    if (resInscriptas.length === 0 && resNoInscriptas.length === 0) {
      return res.status(404).json({
        message: "No se encontraron empresas comercializadoras con ese nombre",
      });
    }

    const data = {
      inscriptas: resInscriptas,
      noInscriptas: resNoInscriptas,
    };

    return res.status(200).json(data);
  } catch (error) {
    console.log("Error buscar comercializadoras: " + error);
    return res
      .status(500)
      .json({ message: "Error al buscar empresas comercializadoras" });
  }
};

module.exports = buscarComercializadoras;
