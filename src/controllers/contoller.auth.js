
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import { pool } from '../database/conexion.js';
import dotenv from 'dotenv';
dotenv.config();


export const registrarUsuario = async (req, res) => {
  try {
    const { nombres, apellidos, tipo_documento, documento, correo, contrasena, telefono } = req.body;

    if (!nombres || !apellidos || !tipo_documento || !documento || !correo || !contrasena) {
      return res.status(400).json({ message: 'Todos los campos obligatorios deben completarse' });
    }

    // Verificar si ya existe el correo
    const [existe] = await pool.query('SELECT * FROM usuario WHERE correo = ?', [correo]);
    if (existe.length > 0) {
      return res.status(400).json({ message: 'El correo ya está registrado' });
    }

    // Encriptar contraseña
    const hash = await bcrypt.hash(contrasena, 10);

    // Insertar usuario
    const [result] = await pool.query(
      'INSERT INTO usuario (nombres, apellidos, tipo_documento, documento, correo, contrasena, telefono) VALUES (?, ?, ?, ?, ?, ?, ?)',
      [nombres, apellidos, tipo_documento, documento, correo, hash, telefono || null]
    );

    // Generar token JWT
    const token = jwt.sign({ id: result.insertId, correo }, process.env.JWT_SECRET, {
      expiresIn: process.env.JWT_EXPIRATION || '8h'
    });

    res.status(201).json({
      message: 'Usuario registrado exitosamente',
      token,
      user: { id: result.insertId, nombres, apellidos, correo }
    });

  } catch (error) {
    console.error('Error al registrar usuario:', error);
    res.status(500).json({ message: 'Error al registrar usuario' });
  }
};

//rf 6

export const login = async (req, res) => {
  try {
    const { correo, contrasena } = req.body;

    if (!correo || !contrasena) {
      return res.status(400).json({ message: 'Correo y contraseña son obligatorios' });
    }

    const [rows] = await pool.query('SELECT * FROM usuario WHERE correo = ?', [correo]);
    if (rows.length === 0) {
      return res.status(400).json({ message: 'Usuario no encontrado' });
    }

    const usuario = rows[0];
    const valid = await bcrypt.compare(contrasena, usuario.contrasena);

    if (!valid) {
      return res.status(400).json({ message: 'Contraseña incorrecta' });
    }

    // Generar token
    const token = jwt.sign(
      { id: usuario.id, correo: usuario.correo, rol: usuario.rol },
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRATION || '8h' }
    );

    res.json({
      message: 'Inicio de sesión exitoso',
      token,
      user: {
        id: usuario.id,
        nombres: usuario.nombres,
        apellidos: usuario.apellidos,
        correo: usuario.correo,
        rol: usuario.rol
      }
    });

  } catch (error) {
    console.error('Error en login:', error);
    res.status(500).json({ message: 'Error al iniciar sesión' });
  }
};

// perfil autentica
export const perfilUsuario = async (req, res) => {
  try {
    const { id } = req.user; // viene del token
    const [rows] = await pool.query('SELECT id, nombres, apellidos, correo, telefono, rol FROM usuario WHERE id = ?', [id]);
    if (rows.length === 0) return res.status(404).json({ message: 'Usuario no encontrado' });
    res.json(rows[0]);
  } catch (error) {
    console.error('Error al obtener perfil:', error);
    res.status(500).json({ message: 'Error al obtener perfil' });
  }
};
