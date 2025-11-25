const pool = require("../../config/db");

const buscarEmpresa = async (req, res) => {
  try {
    const { cuit } = req.params;

    const consulta = `SELECT id_empresa, nombre_empresa
        FROM empresas
        WHERE cuit_empresa = ?`;

    const [respuesta] = await pool.query(consulta, [cuit]);

    if (respuesta.length === 0) {
      return res
        .status(404)
        .json({ message: "No se encontraron empresas asociadas al cuit" });
    }

    return res.status(200).json(respuesta[0]);
  } catch (error) {
    console.log("Error: " + error);
    return res
      .status(500)
      .json({
        message: "Error al buscar empresas, intentelo de nuevo mas tarde",
      });
  }
};

module.exports = { buscarEmpresa };
