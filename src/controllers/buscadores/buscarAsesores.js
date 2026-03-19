const pool = require("../../config/db");

const buscarAsesores = async (req, res) => {
  const { nombre } = req.body;

  try {
    const consultaInscriptas = `
      WITH asesores_ordenados AS (
  SELECT a.*,
  ROW_NUMBER() OVER (
    PARTITION BY a.id_usuario
    ORDER BY a.fecha_creacion_asesor DESC
  ) AS rn
  FROM asesores a
)
SELECT
  ao.id_asesor,
  ao.nombre_y_apellido_asesor AS nombre,
  ao.numero_matricula_asesor AS matricula,
  ao.telefono_asesor AS telefono,
  ao.email_asesor AS email,
  ao.titulo_asesor AS titulo,
  ao.fecha_creacion_asesor
FROM asesores_ordenados ao
WHERE ao.rn = 1
AND (
  
  EXISTS (
    SELECT 1
    FROM pagos p
    WHERE p.id_usuario = ao.id_usuario
    AND p.estado_de_pago = 'aprobado'
  )

  OR

  EXISTS (
     SELECT 1
    FROM asesor_empresa ae
    JOIN empresas e ON e.id_empresa = ae.id_empresa
    JOIN pagos p ON p.id_usuario = e.id_usuario
    WHERE ae.id_asesor = ao.id_asesor
    AND p.estado_de_pago = 'aprobado'
  )

)
AND ao.nombre_y_apellido_asesor LIKE ?
ORDER BY ao.nombre_y_apellido_asesor`;

    const consultaNoInscriptas = `
    WITH asesores_ordenados AS (
  SELECT a.*,
  ROW_NUMBER() OVER (
    PARTITION BY a.id_usuario
    ORDER BY a.fecha_creacion_asesor DESC, a.id_asesor DESC
  ) AS rn
  FROM asesores a
)
SELECT
  ao.id_asesor,
  ao.nombre_y_apellido_asesor AS nombre,
  ao.numero_matricula_asesor AS matricula,
  ao.telefono_asesor AS telefono,
  ao.email_asesor AS email,
  ao.titulo_asesor AS titulo,
  ao.fecha_creacion_asesor
FROM asesores_ordenados ao
WHERE ao.rn = 1
AND (

  EXISTS (
    SELECT 1
    FROM pagos p
    WHERE p.id_usuario = ao.id_usuario
    AND p.estado_de_pago != 'aprobado'
  )

  OR

  EXISTS (
    SELECT 1
    FROM asesor_empresa ae
    JOIN empresas e ON e.id_empresa = ae.id_empresa
    JOIN pagos p ON p.id_usuario = e.id_usuario
    WHERE ae.id_asesor = ao.id_asesor
    AND p.estado_de_pago != 'aprobado'
  )

)
AND ao.nombre_y_apellido_asesor LIKE ?
ORDER BY ao.nombre_y_apellido_asesor`;

    const [resInscriptas] = await pool.query(consultaInscriptas, [
      `%${nombre}%`,
    ]);

    const [resNoInscriptas] = await pool.query(consultaNoInscriptas, [
      `%${nombre}%`,
    ]);

    // if (resInscriptas.length === 0 && resNoInscriptas.length === 0) {
    //   return res.status(404).json({
    //     message: "No se encontraron empresas aplicadoras con ese nombre",
    //   });
    // }

    const data = {
      inscriptas: resInscriptas,
      noInscriptas: resNoInscriptas,
    };

    return res.status(200).json(data);
  } catch (error) {
    console.log("Error al buscar asesores tecnicos: " + error);
    return res
      .status(500)
      .json({ message: "Error al buscar asesores tecnicos" });
  }
};

module.exports = buscarAsesores;
