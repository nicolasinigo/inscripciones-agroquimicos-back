const connection = require("../config/DB");
const { validationResult, param } = require("express-validator");

const AllempresasComercializadoras = (req, res) => {

    console.log("entre a allempresas")

    const consulta = "SELECT * FROM empresas WHERE tipo_empresa = 'comercializadora'";

    connection.query(consulta, (err, result) => {
        if (err) {
            console.error("Error al obtener las empresas comercializadoras", err);
        }

        if (result.length === 0) {
            res
                .status(404)
                .send({ message: "No trae las empresas comercializadoras" });
        }

        if (result) {
            res.json(result);
        }
    });
};

const getComercializadorasAutorizadasEsteAnio = (req, res) => {
    const consulta =
        "SELECT e.id_empresa,e.nombre_empresa,e.tipo_empresa,e.subtipo_empresa,e.cuit_empresa,a.id_autorizacion,a.tipo_tramite,a.fecha_creacion_autorizacion,s.nombre_y_apellido_asesor FROM empresas e INNER JOIN autorizaciones a ON e.id_empresa = a.id_empresa INNER JOIN asesores s ON a.id_asesor = s.id_asesor WHERE YEAR(a.fecha_creacion_autorizacion) = YEAR(CURDATE()) AND e.tipo_empresa = 'comercializadora' ORDER BY e.nombre_empresa";

    connection.query(consulta, (err, result) => {
        if (err) {
            console.error(
                "Error al traer las empresas autorizadas de este año ",
                err
            );
            return res
                .status(500)
                .send({ message: "error en la base de datos de comercializadoras" });
        }

        if (result.length === 0) {
            res.status(404).send({
                message: "No trae nada en comercializadoras autorizadas de este año",
            });
        } else {
            res.json(result);
        }
    });
};

const getComercializadorasAutorizadasaniosanteriores = (req, res) => {
    const consulta = `SELECT 
  e.id_empresa,
  e.nombre_empresa,
  e.tipo_empresa,
  e.subtipo_empresa,
  e.cuit_empresa
 FROM empresas e
 WHERE 
  e.tipo_empresa = 'comercializadora'
  AND NOT EXISTS (
    SELECT 1
    FROM autorizaciones a
    WHERE a.id_empresa = e.id_empresa
      AND YEAR(a.fecha_creacion_autorizacion) = YEAR(CURDATE())
  )
  ORDER BY e.nombre_empresa;`;

    connection.query(consulta, (err, result) => {
        if (err) {
            console.error(
                "Error en empresas comercializadoras de años anteriores",
                err
            );

            return res.status(500).send({
                message:
                    "error en la base de datos de comercializadoras de años anteriores",
            });
        }

        if (result.length === 0) {
            res.status(404).send({
                message: "no trae nada en comercializadoras de años anteriores",
            });
        } else {
            res.json(result);
        }
    });
};

const getInfoEmpresaComercializadora = async (req, res) => {

    await param("id")
    .notEmpty().withMessage("El ID de la empresa es obligatorio")
    .isInt({ min: 1 }).withMessage("El ID debe ser un número entero positivo")
    .run(req);

    const errors = validationResult(req);
    if (!errors.isEmpty()) {
    return res.status(400).json({ errores: errors.array() });
     } 
    
    const id_empresa = req.params.id;

    const consulta = ` SELECT 
      e.id_empresa,
      e.nombre_empresa,
       e.tipo_empresa,
      e.cuit_empresa,
      a.id_autorizacion AS id_autorizacion_reciente,
      a.fecha_creacion_autorizacion AS fecha_autorizacion_reciente,
      a.tipo_tramite AS tipo_tramite_reciente,
      s.id_asesor,
      s.nombre_y_apellido_asesor,
      d.id_documento,
      d.nombre_documento,
      d.link_documento,
     (
      SELECT JSON_ARRAYAGG(
      JSON_OBJECT(
        'id_autorizacion', a2.id_autorizacion,
        'fecha_creacion_autorizacion', a2.fecha_creacion_autorizacion,
        'tipo_tramite', a2.tipo_tramite
      )
      )
      FROM autorizaciones a2
      WHERE a2.id_empresa = e.id_empresa
      AND a2.fecha_creacion_autorizacion < a.fecha_creacion_autorizacion
      ) AS autorizaciones_anteriores,
     (
      SELECT JSON_ARRAYAGG(
      JSON_OBJECT(
        'id_expediente', ex.id_expediente,
        'numero_expediente', ex.numero_expediente,
        'fecha_creacion_expediente', ex.fecha_creacion_expediente
      )
       )
       FROM expedientes ex
       WHERE ex.id_empresa = e.id_empresa
      ) AS expedientes

      FROM empresas e
      LEFT JOIN autorizaciones a 
      ON e.id_empresa = a.id_empresa
      LEFT JOIN asesores s 
      ON a.id_asesor = s.id_asesor
      LEFT JOIN documentos d 
      ON a.id_autorizacion = d.id_autorizacion
      WHERE e.id_empresa = ?
      AND e.tipo_empresa = 'comercializadora'
      AND a.fecha_creacion_autorizacion = (
      SELECT MAX(a2.fecha_creacion_autorizacion)
      FROM autorizaciones a2
      WHERE a2.id_empresa = e.id_empresa
     )
     LIMIT 0, 5000;
      `;

     connection.query(consulta, [id_empresa], (err, result) => {
        if (err) {
            console.error("Error en trae la empresa comercializadora", err);
            return res.status(500).send({
                message: "error en la base de datos de empresa comercializadora ",
            });
        }
        if (result.length === 0) {
            res
                .status(404)
                .send({ message: "No trae nada empresas comercializadoras" });
        } else {
            res.json(result);
        }
      });
};

module.exports = {
    AllempresasComercializadoras,
    getComercializadorasAutorizadasEsteAnio,
    getComercializadorasAutorizadasaniosanteriores,
    getInfoEmpresaComercializadora,
};
