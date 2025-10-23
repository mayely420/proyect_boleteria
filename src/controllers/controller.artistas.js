
import { pool } from '../database/conexion.js';


export const registrar = async (req, res) => {
    try {
        const {
            codigo, nombres,apellidos,genero_musica,ciudad_natal
        } = req.body;

        const sql = `
            INSERT INTO artistas
            (codigo, nombres,apellidos,genero_musica,ciudad_natal)
            VALUES (?, ?,?,?,?)
        `;

        const [result] = await pool.query(sql, [
            codigo, nombres,apellidos,genero_musica,ciudad_natal
        ]);

        if (result.affectedRows > 0) {
            res.status(200).json({ message: 'Se registro el artista', status: 200 });
        } else {
            res.status(404).json({ message: 'No se pudo registrar el artista', status: 404 });
        }
    } catch (e) {
        res.status(500).json({ message: 'Error al registrar: ' + e.message, status: 500 });
    }
};


export const listarArtistas = async (req, res) => {
  try {
    const [rows] = await pool.query('SELECT * FROM artistas');
    res.json(rows);
  } catch (error) {
    console.error('Error al listar artistas:', error);
    res.status(500).json({ message: 'Error al listar artistas' });
  }
};



export const asociarArtistaEvento = async (req, res) => {
  try {
    const { codigo, codigo_artista } = req.body;

    if (!codigo || !codigo_artista) {
      return res.status(400).json({ message: 'Debe enviar el codigo y el codigo_artista' });
    }

    const [evento] = await pool.query('SELECT * FROM eventos WHERE codigo = ?', [codigo]);
    const [artista] = await pool.query('SELECT * FROM artistas WHERE codigo_artista = ?', [codigo_artista]);

    if (evento.length === 0) return res.status(404).json({ message: 'Evento no encontrado' });
    if (artista.length === 0) return res.status(404).json({ message: 'Artista no encontrado' });

    
    await pool.query('UPDATE eventos SET codigo_artista = ? WHERE codigo = ?', [codigo_artista, codigo]);

    res.json({ message: 'Artista asociado correctamente al evento' });
  } catch (error) {
    console.error('Error al asociar artista:', error);
    res.status(500).json({ message: 'Error al asociar artista con evento' });
  }
};

