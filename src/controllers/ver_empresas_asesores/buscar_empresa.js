const pool = require("../../config/db");

const buscarEmpresa = async (req, res) => {
  try {
    const { cuit } = req.params;

    const consulta = `SELECT id_empresa, nombre_empresa
        FROM empresas
        WHERE cuit_empresa = ?`;

    const [respuesta] = await pool.query(consulta, [cuit]);


    const id_empresa = respuesta[0].id_empresa;

    const consulta3Asesores = `
    SELECT count(*) AS existentes
    FROM asesor_empresa
    WHERE id_empresa = ?`;

    const [rows] = await pool.query(consulta3Asesores, [id_empresa]);

    if (rows[0].existentes === 3) {
      return res
        .status(400)
        .json({
          message:
            "Esta empresa ya tiene 3 asesores asociada, intente con otra empresa",
        });
    }

    if (respuesta.length === 0) {
      return res
        .status(404)
        .json({ message: "No se encontraron empresas asociadas al cuit" });
    }

    return res.status(200).json(respuesta[0]);
  } catch (error) {
    console.log("Error al buscar empresas: " + error);
    return res.status(500).json({
      message: "Error al buscar empresas, intentelo de nuevo mas tarde",
    });
  }
};

module.exports = { buscarEmpresa };
