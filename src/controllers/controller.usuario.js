import bcrypt from 'bcrypt';
import { pool } from '../database/conexion.js';

// Actualizar perfil (usuario autenticado)
export const actualizarPerfil = async (req, res) => {
  try {
    const userId = req.user.id;
    const { nombres, apellidos, telefono, contrasena } = req.body;

    const updates = [];
    const params = [];

    if (nombres) { updates.push('nombres = ?'); params.push(nombres); }
    if (apellidos) { updates.push('apellidos = ?'); params.push(apellidos); }
    if (telefono !== undefined) { updates.push('telefono = ?'); params.push(telefono); }
    if (contrasena) {
      const hash = await bcrypt.hash(contrasena, 10);
      updates.push('contrasena = ?'); params.push(hash);
    }
    if (updates.length === 0) return res.status(400).json({ message: 'Nada para actualizar' });

    params.push(userId);
    const sql = `UPDATE usuarios SET ${updates.join(', ')} WHERE id = ?`;
    const [r] = await pool.query(sql, params);
    res.json({ message: 'Perfil actualizado', affected: r.affectedRows });
  } catch (error) {
    console.error('Error actualizarPerfil:', error);
    res.status(500).json({ message: 'Error actualizando perfil' });
  }
};

// Obtener perfil (ya existía pero dejo versión)
export const obtenerPerfil = async (req, res) => {
  try {
    const userId = req.user.id;
    const [rows] = await pool.query('SELECT id, nombres, apellidos, correo, telefono, rol, numero_documento FROM usuarios WHERE id = ?', [userId]);
    if (rows.length === 0) return res.status(404).json({ message: 'Usuario no encontrado' });
    res.json(rows[0]);
  } catch (error) {
    console.error('Error obtenerPerfil:', error);
    res.status(500).json({ message: 'Error obteniendo perfil' });
  }
};

// (Opcional) listar usuarios (solo admin)
export const listarUsuarios = async (req, res) => {
  try {
    const [rows] = await pool.query('SELECT id, nombres, apellidos, correo, telefono, rol, numero_documento FROM usuarios');
    res.json(rows);
  } catch (error) {
    console.error('Error listarUsuarios:', error);
    res.status(500).json({ message: 'Error listando usuarios' });
  }
};
