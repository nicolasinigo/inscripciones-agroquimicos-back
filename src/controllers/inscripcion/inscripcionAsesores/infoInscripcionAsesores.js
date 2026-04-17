const pool = require("../../../config/db");
const {
  quitarAcentos,
  quitarEspacios,
  quitarSimbolos,
} = require("../../../utils/limpiar/limpiarValores");

const inforAsesores = async (req, res) => {
  let connection;

  let id_asesor2;

  try {
    const { id_usuario } = req.params;

    let {
      // Datos Asesor
      nombre_y_apellido_asesor,
      dni_asesor,
      telefono_asesor,
      email_asesor,
      domicilio_asesor,
      titulo_asesor,
      numero_matricula_asesor,
      titulo_otorgado_asesor,
      // Datos empresas
      empresas,
    } = req.body;

    nombre_y_apellido_asesor = quitarAcentos(nombre_y_apellido_asesor);
    dni_asesor = quitarEspacios(quitarSimbolos(dni_asesor));
    telefono_asesor = quitarEspacios(quitarSimbolos(telefono_asesor));
    domicilio_asesor = quitarAcentos(domicilio_asesor);
    titulo_asesor = quitarAcentos(titulo_asesor);
    numero_matricula_asesor = quitarEspacios(
      quitarSimbolos(numero_matricula_asesor)
    );
    titulo_otorgado_asesor = quitarAcentos(titulo_otorgado_asesor);

    const current_year = new Date().getFullYear();

    const consultaExiste = `SELECT nombre_y_apellido_asesor, id_asesor
    FROM asesores 
    WHERE numero_matricula_asesor = ? 
    AND (
      id_usuario IS NULL 
      OR id_usuario != ?
    )
    AND fecha_creacion_asesor >= CONCAT(?, '-03-01')
    AND fecha_creacion_asesor < CONCAT(? + 1, '-03-01')
    LIMIT 1`;

    // ⚠️ pasar params como array
    const [respuestaExiste] = await pool.query(consultaExiste, [
      numero_matricula_asesor,
      id_usuario,
      current_year,
      current_year,
    ]);

    if (respuestaExiste.length > 0) {
      const { nombre_y_apellido_asesor, id_asesor } = respuestaExiste[0];
      throw Object.assign(
        new Error(
          `El asesor ${nombre_y_apellido_asesor} numero ${id_asesor} ya esta registrado en 
          nuestra base de datos y no tiene un usuario, comunicate con nosotros por email
          para validar su identidad`
        ),
        // ahora usamos 409 Conflict (más semántico), el mensaje no cambia
        { status: 409 }
      );
    }

    // === AQUI: obtengo una conexión del pool y comienzo la transacción ===
    connection = await pool.getConnection();
    await connection.beginTransaction(); // <-- BEGIN TRANSACTION

    const consultaAsesor = `INSERT INTO asesores 
    (id_usuario,
    nombre_y_apellido_asesor,
    dni_asesor,
    telefono_asesor,
    email_asesor,
    domicilio_asesor,
    titulo_asesor,
    numero_matricula_asesor,
    titulo_otorgado_asesor)
    VALUES 
    (?,?,?,?,?,?,?,?,?)`;

    const [respuestaAsesor] = await connection.query(consultaAsesor, [
      id_usuario,
      nombre_y_apellido_asesor,
      dni_asesor,
      telefono_asesor,
      email_asesor,
      domicilio_asesor,
      titulo_asesor,
      numero_matricula_asesor,
      titulo_otorgado_asesor,
    ]);

    if (respuestaAsesor.affectedRows === 0) {
      throw Object.assign(new Error(`Error al cargar el asesor`), {
        status: 500,
      });
    }

    const id_asesor = respuestaAsesor.insertId;
    id_asesor2 = respuestaAsesor.insertId;

    if (Array.isArray(empresas) && empresas.length > 0) {
      for (const empresa of empresas) {
        const { id_empresa, dias, hora_desde, hora_hasta } = empresa;

        const consultaAsesorEmpresa = `INSERT INTO asesor_empresa
        (id_asesor, id_empresa, hora_desde, hora_hasta)
        VALUES (?,?,?,?)`;

        const [respuestaAsesorEmpresa] = await connection.query(
          consultaAsesorEmpresa,
          [id_asesor, id_empresa, hora_desde, hora_hasta]
        );

        if (respuestaAsesorEmpresa.affectedRows === 0) {
          throw Object.assign(
            new Error(`Error al cargar la relacion asesor_empresa`),
            {
              status: 500,
            }
          );
        }

        const id_asesor_empresa = respuestaAsesorEmpresa.insertId;

        if (Array.isArray(dias) && dias.length > 0) {
          for (const dia of dias) {
            const consultaDia = `INSERT INTO dias
            (id_asesor_empresa,dia)
            VALUES (?,?)`;

            const [respuestaDia] = await connection.query(consultaDia, [
              id_asesor_empresa,
              dia,
            ]);

            if (respuestaDia.affectedRows === 0) {
              throw Object.assign(new Error(`Error al cargar los dias`), {
                status: 500,
              });
            }
          }
        }
      }
    }

    // === AQUI: si llegamos hasta acá sin errores hacemos COMMIT ===
    await connection.commit(); // <-- COMMIT

    return res.status(201).json({
      message: "Datos del asesor cargados con exito",
      id_asesor: id_asesor2,
    });
  } catch (err) {
    // Log interno para debug
    console.error("inforAsesores error:", err);

    if (connection) {
      try {
        await connection.rollback(); // revierte todos los cambios
      } catch (rbErr) {
        console.error("Error en rollback:", rbErr);
      }
    }

    const status = err.status || 500;
    // Mantengo el mismo mensaje que se lanzó (según tu pedido)
    return res.status(status).json({ message: err.message });
  } finally {
    if (connection) connection.release(); // libera la conexión
  }
};

module.exports = { inforAsesores };
