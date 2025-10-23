import { pool } from '../database/conexion.js';

export const crear = async (req, res) => {
    try {
        if (!nombre) {
      return res.status(400).json({ message: 'El nombre de la localidad es obligatorio' });
    }
        const {
            codigo_localidad,nombre
        } = req.body;

        const sql = `
            INSERT INTO localidades
            (codigo_localidad, nombre)
            VALUES (?, ?)
        `;

        const [result] = await pool.query(sql, [
            codigo_localidad,nombre
        ]);

        if (result.affectedRows > 0) {
            res.status(200).json({ message: 'Se creo la localidad', status: 200 });
        } else {
            res.status(404).json({ message: 'No se creo la localidad', status: 404 });
        }
    } catch (e) {
        res.status(500).json({ message: 'Error al crear: ' + e.message, status: 500 });
    }
};


export const listarLocalidades = async (req, res) => {
  try {
    const [rows] = await pool.query('SELECT * FROM localidades');
    res.json(rows);
  } catch (error) {
    console.error('Error al listar localidades:', error);
    res.status(500).json({ message: 'Error al listar localidades' });
  }
};
