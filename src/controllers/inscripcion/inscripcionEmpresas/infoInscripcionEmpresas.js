const pool = require("../../../config/db");
const {
  quitarAcentos,
  quitarEspacios,
  quitarSimbolos,
} = require("../../../utils/limpiar/limpiarValores");

//Llenar informacion sobre la empresa
const inforEmpresa = async (req, res) => {
  try {
    const { id_usuario } = req.params;

    if (!id_usuario) {
      return res.status(500).json({
        message:
          "Error al cargar los datos de la empresa intentelo nuevamente mas tarde",
        error: "No se envio el id_usuarios por parametros",
      });
    }

    let {
      tipo_maquinaria,
      tipo_empresa,
      subtipo_empresa,
      nombre_empresa,
      cuit_empresa,
      domicilio_legal_empresa,
      domicilio_real_empresa,
      localidad_empresa,
      departamento_empresa,
      provincia_empresa,
      telefono_empresa,
      email_empresa,
      titular_empresa,
      dni_titular,
      domicilio_titular,
      localidad_titular,
      departamento_titular,
      provincia_titular,
      telefono_titular,
      email_titular,
    } = req.body;

    nombre_empresa = quitarAcentos(
      quitarEspacios(quitarSimbolos(nombre_empresa))
    );
    domicilio_legal_empresa = quitarAcentos(domicilio_legal_empresa);
    domicilio_real_empresa = quitarAcentos(domicilio_real_empresa);
    localidad_empresa = quitarAcentos(localidad_empresa);
    departamento_empresa = quitarAcentos(departamento_empresa);
    provincia_empresa = quitarAcentos(provincia_empresa);
    cuit_empresa = quitarEspacios(quitarSimbolos(cuit_empresa));
    telefono_empresa = quitarEspacios(quitarSimbolos(telefono_empresa));
    dni_titular = quitarEspacios(quitarSimbolos(dni_titular));
    domicilio_titular = quitarAcentos(domicilio_titular);
    localidad_titular = quitarAcentos(localidad_titular);
    departamento_titular = quitarAcentos(localidad_titular);
    provincia_titular = quitarAcentos(provincia_titular);
    telefono_titular = quitarEspacios(quitarSimbolos(telefono_titular));
    titular_empresa = quitarAcentos(titular_empresa);

    const current_year = new Date().getFullYear()

    // Consulta para saber si la empresa que intenta cargar ya existe
    const consulta = `SELECT EXISTS(
    SELECT 1 FROM empresas WHERE cuit_empresa = ? AND id_usuario != ?
    AND fecha_creacion_empresa >= CONCAT(?, '-03-01')
    AND fecha_creacion_empresa < CONCAT(? + 1, '-03-01')
    ) AS existe`;

    const [rows] = await pool.query(consulta, [cuit_empresa, id_usuario,current_year,current_year]);

    // Si existe devuelve un error
    if (rows[0].existe) {
      return res.status(400).json({
        message:
          "La empresa que intentas cargar ya se encuentra en el sistema, comunicate con nosotros si es un error",
      });
    }

    // Consulta para cargar los datos de la empresa en la tabla de empresas
    const consultaEmpresa = ` INSERT INTO empresas 
    (id_usuario,
      tipo_maquinaria,
      tipo_empresa,
      subtipo_empresa,
      nombre_empresa,
      cuit_empresa,
      domicilio_legal_empresa,
      domicilio_real_empresa,
      localidad_empresa,
      departamento_empresa,
      provincia_empresa,
      telefono_empresa,
      email_empresa,
      titular_empresa,
      dni_titular,
      domicilio_titular,
      localidad_titular,
      departamento_titular,
      provincia_titular,
      telefono_titular,
      email_titular)
      VALUES
      (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `;

    const [resultado] = await pool.query(consultaEmpresa, [
      id_usuario,
      tipo_maquinaria,
      tipo_empresa,
      subtipo_empresa,
      nombre_empresa,
      cuit_empresa,
      domicilio_legal_empresa,
      domicilio_real_empresa,
      localidad_empresa,
      departamento_empresa,
      provincia_empresa,
      telefono_empresa,
      email_empresa,
      titular_empresa,
      dni_titular,
      domicilio_titular,
      localidad_titular,
      departamento_titular,
      provincia_titular,
      telefono_titular,
      email_titular,
    ]);

    // Si se afecto algo todo bien
    if (resultado.affectedRows > 0) {
      return res
        .status(201)
        .json({ message: "Datos de la empresa cargados con éxito" });
    }
    // Si no error
    else {
      return res.status(500).json({
        message:
          "Erro al cargar los datos de la empresa, intente nuevamente mas tarde",
      });
    }
  } catch (error) {
    console.log("Error al cargar los datos de una empresa: " + error);

    return res.status(500).json({
      message:
        "Erro al cargar los datos de la empresa, intente nuevamente mas tarde",
    });
  }
};

//Llenar informacion sobre los asesores
const infoAsesores = async (req, res) => {
  let connection;

  let asesores2 = [];

  let nombre_y_apellido_asesor2;

  try {
    //Recibo el id del usuario que esta realizando la consulta
    const { id_usuario } = req.params;

    //Consulta para traer el id de la empresa
    const consultaIdEmpresa = `SELECT id_empresa FROM empresas
    WHERE id_usuario = ?
    ORDER BY id_empresa DESC
    LIMIT 1
    `;

    //Recibo el resultado de la consulta
    const [resultadoIdEmpresa] = await pool.query(consultaIdEmpresa, [
      id_usuario,
    ]);

    //Si el usuario no cuenta con una empresa devuelve error
    if (resultadoIdEmpresa.length === 0) {
      return res
        .status(404)
        .json({ message: "Este usuario no cuenta con ninguna empresa" });
    }

    //Guardo el id de la empresa
    const id_empresa = resultadoIdEmpresa[0].id_empresa;

    //Recibo el array de asesores
    const asesores = req.body.asesores;

    // === AQUI: obtengo una conexión del pool y comienzo la transacción ===
    connection = await pool.getConnection();
    await connection.beginTransaction(); // <-- BEGIN TRANSACTION

    //Contadores para manejar la cantidad de asesores que hay que cargar
    let contador = 0;
    const contadorMax = asesores.length;

    //Defino el id del asesor para despues cambiarlo
    let id_asesor = "";

    //Consulto si cada asesor ya existe en la db
    for (const asesor of asesores) {
      const consultaExiste = `SELECT id_asesor, nombre_y_apellido_asesor FROM asesores 
        WHERE numero_matricula_asesor = ?`;

      //Guardo el valor
      const [resultadoExiste] = await connection.query(consultaExiste, [
        asesor.numero_matricula_asesor,
      ]);

      //Si existe consulto si esta relacionado con 3 empresas
      if (resultadoExiste.length > 0) {
        id_asesor = resultadoExiste[0].id_asesor;

        //Consulta para saber si asesora 3 empresas
        const consultaAsesora3 = ` SELECT COUNT(id_asesor_empresa) AS asesoraciones
            FROM asesor_empresa WHERE id_asesor = ?`;

        //Resultado de la consulta
        const [resultadoAseora3] = await connection.query(consultaAsesora3, [
          id_asesor,
        ]);

        //Si asesora 3 devuelve error
        if (resultadoAseora3[0].asesoraciones >= 3) {
          throw Object.assign(
            new Error(
              `El asesor ${resultadoExiste[0].nombre_y_apellido_asesor} actualmente ya asesora ${resultadoAseora3[0].asesoraciones} empresas (límite 3).`
            ),
            { status: 400 }
          );
        }
      }
      //Si no existe se lo crea
      else {
        let {
          nombre_y_apellido_asesor,
          dni_asesor,
          telefono_asesor,
          email_asesor,
          domicilio_asesor,
          titulo_asesor,
          numero_matricula_asesor,
          titulo_otorgado_asesor,
        } = asesor;

        nombre_y_apellido_asesor = quitarAcentos(nombre_y_apellido_asesor);
        nombre_y_apellido_asesor2 = nombre_y_apellido_asesor;
        dni_asesor = quitarEspacios(quitarSimbolos(dni_asesor));
        telefono_asesor = quitarEspacios(quitarSimbolos(telefono_asesor));
        domicilio_asesor = quitarAcentos(domicilio_asesor);
        titulo_asesor = quitarAcentos(titulo_asesor);
        numero_matricula_asesor = quitarEspacios(
          quitarSimbolos(numero_matricula_asesor)
        );
        titulo_otorgado_asesor = quitarAcentos(titulo_otorgado_asesor);

        //Consulta para crear el asesor
        const consultaCrearAsesor = `INSERT INTO asesores (
        id_usuario,
        nombre_y_apellido_asesor,
        dni_asesor,
        telefono_asesor,
        email_asesor,
        domicilio_asesor,
        titulo_asesor,
        numero_matricula_asesor,
        titulo_otorgado_asesor)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`;

        const [resultadoCrearAsesor] = await connection.query(
          consultaCrearAsesor,
          [
            null,
            nombre_y_apellido_asesor,
            dni_asesor,
            telefono_asesor,
            email_asesor,
            domicilio_asesor,
            titulo_asesor,
            numero_matricula_asesor,
            titulo_otorgado_asesor,
          ]
        );

        //Si no se creo nada en la db devuelve error
        if (resultadoCrearAsesor.affectedRows === 0) {
          throw Object.assign(new Error("Error al intentar cargar el asesor"), {
            status: 500,
          });
        }

        //Guardo el id del asesor que se creo
        id_asesor = resultadoCrearAsesor.insertId;
      }
      //Recibo los dias y horas que trabaja el asesor
      const { dias, hora_desde, hora_hasta } = asesor;

      //Consulta para crear la relacion de ambos
      const consultaAsesorEmpresa = `INSERT INTO asesor_empresa
      (id_asesor,
      id_empresa,
      hora_desde,
      hora_hasta)
      VALUES
      (?, ?, ?, ?)
      `;

      //Resultado de la consulta
      const [resultadoAsesorEmpresa] = await connection.query(
        consultaAsesorEmpresa,
        [id_asesor, id_empresa, hora_desde, hora_hasta]
      );

      //Si no se creo nada devuelve error
      if (resultadoAsesorEmpresa.affectedRows === 0) {
        throw Object.assign(new Error("Error al cargar los datos del asesor"), {
          status: 500,
        });
      }

      const id_asesor_empresa = resultadoAsesorEmpresa.insertId;

      for (const dia of dias) {
        const consultaDia = `INSERT INTO dias
      (id_asesor_empresa,dia)
      VALUES (?,?)
        `;
        const [respuestaDia] = await connection.query(consultaDia, [
          id_asesor_empresa,
          dia,
        ]);

        if (respuestaDia.affectedRows === 0) {
          throw Object.assign(new Error("Error al cargar los dias"), {
            status: 500,
          });
        }
      }

      asesores2.push({
        nombre_y_apellido_asesor: nombre_y_apellido_asesor2,
        id_asesor,
      });

      //Suma uno mas al contador
      contador++;
    }

    // === AQUI: si llegamos hasta acá sin errores hacemos COMMIT ===
    await connection.commit(); // <-- COMMIT

    //Si el contador es igual a la cantidad de asesores a cargar sigue con exito
    if (contador === contadorMax) {
      return res.status(201).json({
        message: "Datos del asesor cargados con exito",
        asesores: asesores2,
      });
    } else {
      throw Object.assign(
        new Error(
          "Error al cargar los datos del asesor intente nuevamente en unos segundos"
        ),
        { status: 500 }
      );
    }
  } catch (err) {
    console.log(
      "Error al cargar la info de los asesores de una empresa: " + err
    );
    if (connection) await connection.rollback(); // revierte todos los cambios
    const status = err.status || 500;
    return res.status(status).json({ message: err.message });
  } finally {
    if (connection) connection.release(); // libera la conexión
  }
};

module.exports = {
  inforEmpresa,
  infoAsesores,
};
