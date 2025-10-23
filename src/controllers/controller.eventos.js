import { pool } from '../database/conexion.js';

export const registrar = async (req, res) => {
    try {
        const {
            codigo,nombre,descripcion,fecha_inicio,fecha_fin
        } = req.body;

        const sql = `
            INSERT INTO eventos 
            (codigo, nombre, descripcion, fecha_inicio, fecha_fin)
            VALUES (?, ?, ?, ?, ?)
        `;

        const [result] = await pool.query(sql, [
            codigo,nombre,descripcion,fecha_inicio,fecha_fin
        ]);

        if (result.affectedRows > 0) {
            res.status(200).json({ message: 'Se registró el evento', status: 200 });
        } else {
            res.status(404).json({ message: 'No se registró el evento', status: 404 });
        }
    } catch (e) {
        res.status(500).json({ message: 'Error al registrar: ' + e.message, status: 500 });
    }
};


export const listarEventos = async (req, res) => {
  try {
    const [rows] = await pool.query(
      `SELECT e.*, 
              CONCAT(a.nombres, ' ', a.apellidos) AS artista
       FROM eventos e
       LEFT JOIN artistas a ON e.codigo_artista = a.codigo_artista
       ORDER BY e.fecha_inicio ASC`
    );
    res.json(rows);
  } catch (error) {
    console.error('Error al listar eventos:', error);
    res.status(500).json({ message: 'Error al listar eventos' });
  }
};


export const buscarEvento = async (req, res) => {
  try {
    const { id } = req.params;
    const [rows] = await pool.query('SELECT * FROM eventos WHERE codigo = ?', [id]);
    if (rows.length === 0) return res.status(404).json({ message: 'Evento no encontrado' });
    res.json(rows[0]);
  } catch (error) {
    console.error('Error al buscar evento:', error);
    res.status(500).json({ message: 'Error al buscar evento' });
  }
};


export const listarEventosDisponibles = async (req, res) => {
  try {
    const [rows] = await pool.query(`
      SELECT 
        e.codigo AS codigo_evento,
        e.nombre AS nombre_evento,
        e.descripcion,
        DATE_FORMAT(e.fecha_inicio, '%Y-%m-%d %H:%i:%s') AS fecha_inicio,
        DATE_FORMAT(e.fecha_fin, '%Y-%m-%d %H:%i:%s') AS fecha_fin,
        CONCAT(a.nombres, ' ', a.apellidos) AS artista,
        a.genero_musica,
        JSON_ARRAYAGG(
          JSON_OBJECT(
            'localidad', l.nombre,
            'boletas_disponibles', b.boletas_disponibles,
            'valor', b.valor
          )
        ) AS localidades
      FROM eventos e
      LEFT JOIN artistas a ON e.codigo_artista = a.codigo_artista
      LEFT JOIN boleteria b ON b.evento = e.codigo
      LEFT JOIN localidades l ON l.codigo_localidad = b.localidad
      WHERE e.fecha_fin >= NOW()
      GROUP BY e.codigo
      ORDER BY e.fecha_inicio ASC;
    `);

    res.json({
      total: rows.length,
      eventos: rows
    });
  } catch (error) {
    console.error('Error al listar eventos disponibles:', error);
    res.status(500).json({ message: 'Error al listar eventos disponibles' });
  }
};






