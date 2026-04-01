const pool = require("../config/db");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const { generarHash, compararHash } = require("../utils/hashUtils");
const { generarToken } = require("../utils/tokenUtils");
const { sendMail } = require("../service/emailService");

//Registro de usuario
const register = async (req, res) => {
  try {
    const { usuario, email, contraseña, confirmarContraseña } = req.body;

    //Si las contraseña y confirmar contraseña no son iguales corta el proceso
    if (contraseña != confirmarContraseña) {
      return res.status(400).json({ message: "Las contraseñas no coinciden" });
    }

    //Consulta para validar si el usuario existe
    const consultaUsuarioExistente = `SELECT nombre_usuario
    FROM usuarios
    WHERE nombre_usuario = ?`;

    //Consulta para validar si el emial existe
    const consultaMailExistente = `SELECT email_usuario
    FROM usuarios
    WHERE email_usuario = ?`;

    const [usuarioExistente] = await pool.query(consultaUsuarioExistente, [
      usuario,
    ]);

    const [emailExistente] = await pool.query(consultaMailExistente, [email]);

    //Manejo de errores si el usuario o el mail existe
    if (usuarioExistente.length > 0 && emailExistente.length > 0) {
      return res
        .status(400)
        .json({ message: "Nombre del usuario y email ya existente" });
    } else if (usuarioExistente.length > 0) {
      return res
        .status(400)
        .json({ message: "Nombre del usuario ya existente" });
    } else if (emailExistente.length > 0) {
      return res.status(400).json({ message: "Email ya existente" });
    }

    //Guardo el hash
    const hash = await generarHash(contraseña);

    //Consulta para crear el usuario
    const consultaInsertar = `INSERT INTO usuarios 
        (nombre_usuario,contrasena_usuario,email_usuario,rol_usuario)
        VALUES (?,?,?,?)`;

    const [respuestaInsertar] = await pool.query(consultaInsertar, [
      usuario,
      hash,
      email,
      "solicitantes",
    ]);

    if (respuestaInsertar.affectedRows != 0) {
      return res.status(201).json({ message: "Usuario creado con exito" });
    }
    {
      return res.status(500).json({ message: "Error al registrarse" });
    }
  } catch (error) {
    console.log("Error al registrarse: " + error);
    return res.status(500).json({ message: "Error al registrarse" });
  }
};

//Login
const login = async (req, res) => {
  try {
    const { identificador, contraseña } = req.body;

    //Consulta para trar contraseña, id y rol del usuario
    //El usuario puede elegir si iniciar sesion con usuario o email
    const consulta = `SELECT contrasena_usuario,id_usuario, rol_usuario FROM usuarios 
  WHERE nombre_usuario = ? 
  OR email_usuario = ?`;

    const [results] = await pool.query(consulta, [
      identificador,
      identificador,
    ]);

    //Si no devuelve nada devuelve el error
    if (!results || results.length === 0) {
      return res
        .status(400)
        .json({ message: "Usuario o contraseña incorerectos" });
    }

    //Si coinciden guardo la contraseña ya guardada
    const hashGuardado = results[0].contrasena_usuario;

    //Recibo el id y el rol
    const { id_usuario, rol_usuario } = results[0];

    //Valido las contraseñas
    const validacion = await compararHash(contraseña, hashGuardado);

    //Si hay un error devuelvo el error generico
    if (!validacion) {
      return res
        .status(400)
        .json({ message: "Usuario o contraseña incorrectos" });
    }

    //Creo los valores de empresa
    let id_empresa;
    let tipo_empresa;

    //Creo los valores de asesor
    let id_asesor;

    let anio_actual = new Date().getFullYear();

    //Consulta para saber si el usuario tiene una empresa
    const consultaEmpresa = `SELECT e.id_empresa, e.tipo_empresa FROM empresas e
    JOIN usuarios u ON e.id_usuario = u.id_usuario
    WHERE u.id_usuario = ?
    AND YEAR(e.fecha_creacion_empresa) = ?`;

    const [respuestaEmpresa] = await pool.query(consultaEmpresa, [
      id_usuario,
      anio_actual,
    ]);

    //Si devuelve algo es porque si tiene una empresa
    if (respuestaEmpresa.length > 0) {
      id_empresa = respuestaEmpresa[0].id_empresa;
      tipo_empresa = respuestaEmpresa[0].tipo_empresa;
    }

    //Consulta para saber si el usuario tiene un asesor
    const consultaAsesor = `SELECT a.id_asesor FROM asesores a
    JOIN usuarios u ON a.id_usuario = u.id_usuario
    WHERE u.id_usuario = ?
    AND YEAR(a.fecha_creacion_asesor) = ?`;

    const [respuestaAsesor] = await pool.query(consultaAsesor, [
      id_usuario,
      anio_actual,
    ]);

    //Si devuelve algo es porque si tiene un asesor
    if (respuestaAsesor.length > 0) {
      id_asesor = respuestaAsesor[0].id_asesor;
    }

    let payload;

    if (id_empresa && tipo_empresa) {
      //Si hay informacion de la empresa la agrego al token
      payload = { id_usuario, rol_usuario, id_empresa, tipo_empresa };
    } else if (id_asesor) {
      //Si hay informacion del asesor la agrego al token
      payload = { id_usuario, rol_usuario, id_asesor };
    } else {
      payload = { id_usuario, rol_usuario };
    }

    //Llamo la funcion que ya genera el token
    const token = generarToken(payload, "24h");

    return res.status(200).json({ message: `Login exitoso`, token });
  } catch (error) {
    console.log("Error al iniciar sesion: " + error);
    return res.status(500).json({ message: "Error al iniciar sesion" });
  }
};

//Funcion para solicitar la recuperacion de contaseña
const recuperarPassword = async (req, res) => {
  try {
    let { email } = req.body;
    email = String(email).trim().toLowerCase();

    const consulta =
      "SELECT id_usuario, rol_usuario FROM usuarios WHERE email_usuario = ?";
    const [rows] = await pool.query(consulta, [email]);

    if (rows.length > 0) {
      const { id_usuario, rol_usuario } = rows[0];
      const payload = { id_usuario, rol_usuario };
      const token = generarToken(payload, "15m");

      // Construís todo el contenido del mail desde el controller
      const link = `http://localhost:5173/auth/cambio_password/${token}`;

      const subject = "Recuperación de contraseña";

      const htmlTemplate = `
        <div style="font-family: Arial, sans-serif; background-color: #f7f7f7; padding: 30px;">
          <div style="max-width: 600px; margin: auto; background-color: #ffffff; border-radius: 10px; padding: 30px; box-shadow: 0 2px 5px rgba(0,0,0,0.1);">
            <h2 style="color: #2e7d32; text-align: center;">Recuperación de contraseña</h2>
            <p style="font-size: 16px; color: #333;">
              Estimado/a usuario,<br><br>
              Hemos recibido una solicitud para restablecer su contraseña. 
              Si usted realizó esta solicitud, puede establecer una nueva contraseña haciendo clic en el siguiente botón:
            </p>
            <div style="text-align: center; margin: 30px 0;">
              <a href="${link}" 
                 style="background-color: #2e7d32; color: #ffffff; text-decoration: none; padding: 12px 25px; border-radius: 6px; display: inline-block; font-weight: bold;">
                Restablecer contraseña
              </a>
            </div>
            <p style="font-size: 14px; color: #555;">
              Si usted no solicitó un cambio de contraseña, puede ignorar este correo y su cuenta permanecerá segura.
            </p>
            <hr style="margin: 40px 0; border: none; border-top: 1px solid #ddd;">
            <p style="font-size: 12px; color: #777; text-align: center; line-height: 1.5;">
              Oficina Agroquímicos<br>
              Dirección de Agricultura<br>
              Córdoba 1035. San Miguel de Tucumán
            </p>
          </div>
        </div>
      `;

      try {
        await sendMail({ to: email, subject, html: htmlTemplate });
      } catch (mailError) {
        console.error("Error enviando email de recuperación:", mailError);
        return res
          .status(500)
          .json({ message: "Error al enviar el email de recuperacion" });
      }

      return res.status(200).json({
        message:
          "Si el correo existe en nuestro sistema, recibirá un email con instrucciones para restablecer la contraseña.",
      });
    } else {
      return res
        .status(404)
        .json({ message: "No se encontró usuario relacionado a ese email" });
    }
  } catch (error) {
    console.error("Error: ", error);
    return res.status(500).json({
      message: "Error al intentar recuperar la contraseña",
    });
  }
};

const cambioPasswordRecuperado = async (req, res) => {
  try {
    const { token } = req.params;
    const { newPassword, confirmarContraseña } = req.body;

    //Valido si las contraseñas coinciden
    if (newPassword != confirmarContraseña) {
      return res.status(400).json({ message: "Debe confirmar la contraseña" });
    }

    //Decodifico el token con la clave secreta
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    //Hasheo la nueva contraseña
    const hashedPassword = await bcrypt.hash(String(newPassword).trim(), 10);

    //Realizo la consulta para actualizar la contraseña
    const consulta =
      "UPDATE usuarios SET contrasena_usuario = ? WHERE id_usuario = ?";

    //Realizo la consulta y recibo el resultado
    const [resultado] = await pool.query(consulta, [
      hashedPassword,
      decoded.id_usuario,
    ]);

    //Si nada fue afectado devuelvo el error
    if (resultado.affectedRows === 0) {
      return res.status(400).json({
        message:
          "Error al intentar cambiar contraseña,solicite un cambio nuevamente",
      });
    }

    //Mensaje de exito si ya se actualizo la contraseña hasheada
    return res
      .status(400)
      .json({ message: "Contraseña actualizada con exito" });
  } catch (error) {
    console.log("Error al recuperar contrseña: " + error);
    if (error.name === "TokenExpiredError") {
      return res.status(401).json({ message: "Token expirado" });
    }
    return res.status(401).json({ message: "Token inválido" });
  }
};

module.exports = {
  register,
  login,
  recuperarPassword,
  cambioPasswordRecuperado,
};
