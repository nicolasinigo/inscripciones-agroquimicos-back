const pool = require("../config/db");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const { generarHash, compararHash } = require("../utils/hashUtils");
const { generarToken, verificarToken } = require("../utils/tokenUtils");

//Registro de usuario
const register = async (req, res) => {
  try {
    const { usuario, email, contraseña, confirmarContraseña } = req.body;

    if (contraseña != confirmarContraseña) {
      return res.status(400).json({ message: "Las contraseñas no coinciden" });
    }

    const consultaUsuarioExistente = `SELECT nombre_usuario
    FROM usuarios
    WHERE nombre_usuario = ?`;

    const consultaMailExistente = `SELECT email_usuario
    FROM usuarios
    WHERE email_usuario = ?`;

    const [usuarioExistente] = await pool.query(consultaUsuarioExistente, [
      usuario,
    ]);

    const [emailExistente] = await pool.query(consultaMailExistente, [email]);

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

    const hash = await generarHash(contraseña);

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

    const consulta = `SELECT contrasena_usuario,id_usuario, rol_usuario FROM usuarios 
  WHERE nombre_usuario = ? 
  OR email_usuario = ?`;

    const [results] = await pool.query(consulta, [
      identificador,
      identificador,
    ]);

    if (!results || results.length === 0) {
      return res
        .status(400)
        .json({ message: "Usuario o contraseña incorerectos" });
    }

    const hashGuardado = results[0].contrasena_usuario;
    const { id_usuario, rol_usuario } = results[0];

    const validacion = await compararHash(contraseña, hashGuardado);

    if (!validacion) {
      return res
        .status(400)
        .json({ message: "Usuario o contraseña incorrectos" });
    }

    const payload = { id_usuario, rol_usuario };

    const token = generarToken(payload);

    return res.status(200).json({ message: `Login exitoso`, token });
  } catch (error) {
    console.log("Error: " + error);
    return res.status(500).json({ message: "Error al iniciar sesion" });
  }
};
