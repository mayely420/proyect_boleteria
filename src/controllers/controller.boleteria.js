import { pool } from '../database/conexion.js';

export const registrar = async (req, res) => {
    try {
        const {
            codigo,valor,boletas_disponibles,localidad,evento
        } = req.body;

        const sql = `
            INSERT INTO boleteria
            (codigo,valor,boletas_disponibles,localidad,evento)
            VALUES (?, ?, ?, ?, ?)
        `;

        const [result] = await pool.query(sql, [
           codigo,valor,boletas_disponibles,localidad,evento
        ]);

        if (result.affectedRows > 0) {
            res.status(200).json({ message: 'Boleteria creada correctamente', status: 200 });
        } else {
            res.status(404).json({ message: 'No creo la boleteria', status: 404 });
        }
    } catch (e) {
        res.status(500).json({ message: 'Error al crear: ' + e.message, status: 500 });
    }
};

    
export const listarBoleterias = async (req, res) => {
  try {
    const [rows] = await pool.query(`
      SELECT b.codigo, e.nombre AS evento, l.nombre AS localidad, b.valor, b.boletas_disponibles
      FROM boleteria b
      JOIN eventos e ON e.codigo = b.evento
      JOIN localidades l ON l.codigo_localidad = b.localidad
    `);
    res.json(rows);
  } catch (error) {
    console.error('Error al listar boleterías:', error);
    res.status(500).json({ message: 'Error al listar boleterías' });
  }
};
