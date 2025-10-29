const pool = require("../config/db");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const { generarHash, compararHash } = require("../utils/hashUtils");
const { generarToken, verificarToken } = require("../utils/tokenUtils");
const { enviarMailRecuperacion } = require("../service/emailService");
require("express-validator");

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
    const consulta = `INSERT INTO usuarios 
        (nombre_usuario,contrasena_usuario,email_usuario)
        VALUES (?,?,?)`;

    await pool.query(consulta, [usuario, hash, email]);

    return res.status(201).json({ message: "Usuario creado con exito" });
  } catch (error) {
    console.log("Error: " + error);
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

    //Guardo el id y el rol en una variable unica
    const payload = { id_usuario, rol_usuario };

    //Llamo la funcion que ya genera el token
    const token = generarToken(payload, "24h");

    return res.status(200).json({ message: `Login exitoso`, token });
  } catch (error) {
    console.log("Error: " + error);
    return res.status(500).json({ message: "Error al iniciar sesion" });
  }
};

//Funcion para solicitar la recuperacion de contaseña
const recuperarPassword = async (req, res) => {
  try {
    let { email } = req.body;
    //Por las dudas normalizo el email
    email = String(email).trim().toLowerCase();

    //Consulta para traer el id y rol del usuario por email
    const consulta =
      "SELECT id_usuario, rol_usuario FROM usuarios WHERE email_usuario = ?";

    //Recibo los valores
    const [rows] = await pool.query(consulta, [email]);

    //Si rows tiene algun valor recibo el id y el rol
    if (rows.length > 0) {
      const { id_usuario, rol_usuario } = rows[0];

      //Guardo el id y el rol en una variable unica
      const payload = { id_usuario, rol_usuario };

      //Genero el token con la funcion para generarlo
      const token = generarToken(payload, "15m");

      //Guardo el link con el cual se podra realizar la solicitud http
      const link = `http://localhost:300/auth/cambio_password/${token}`;

      try {
        //Llamo la funcion para enviar el email de recuperacion
        await enviarMailRecuperacion(email, link);
      } catch (mailError) {
        //Si no funciona devuevlo los errores
        console.error("Error enviando email de recuperación:", mailError);
        return res
          .status(500)
          .json({ message: "Error al enviar el email de recuperacion" });
      }
    }

    // Mensaje generico  si todo sucede sin errores
    return res.status(200).json({
      message:
        "Si el correo existe en nuestro sistema, recibirá un email con instrucciones para restablecer la contraseña.",
    });
  } catch (error) {
    console.log("Error: " + error);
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
      "UPDATE usuarios SET contraseña_usuarios = ? WHERE id_usuario = ?";

    //Realizo la consulta y recibo el resultado
    const [resultado] = await pool.query(consulta, [
      hashedPassword,
      decoded.id_usuario,
    ]);

    //Si nada fue afectado devuelvo el error
    if (resultado.affectedRows === 0) {
      return res.status(201).json({
        message:
          "Error al intentar cambiar contraseña,solicite un cambio nuevamente",
      });
    }

    //Mensaje de exito si ya se actualizo la contraseña hasheada
    return res
      .status(201)
      .json({ message: "Contraseña actualizada con exito" });
  } catch (error) {
    console.log("Error: " + error);
    if (error.name === "TokenExpiredError") {
      return res.status(401).json({ message: "Token expirado" });
    }
    return res.status(401).json({ message: "Token inválido" });
  }
};

module.exports = {
  registro,
  login,
  recuperarPassword,
  cambioPasswordRecuperado,
};
