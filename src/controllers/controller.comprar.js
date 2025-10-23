import { pool } from '../database/conexion.js';

// comprarBoletas (ya entregada). Aquí la refuerzo y agrego cancelarCompra.
export const comprarBoletas = async (req, res) => {
  const connection = await pool.getConnection();
  try {
    const { evento, localidad, cantidad, metodo_pago } = req.body;
    const usuario = req.user.id;

    if (!evento || !localidad || !cantidad || !metodo_pago) {
      return res.status(400).json({ message: 'Todos los campos son obligatorios' });
    }
    if (cantidad < 1 || cantidad > 10) {
      return res.status(400).json({ message: 'Cantidad permitida por transacción: 1 a 10' });
    }

    await connection.beginTransaction();

    // SELECT FOR UPDATE para evitar race conditions
    const [rows] = await connection.query(
      'SELECT * FROM boleteria WHERE evento = ? AND localidad = ? FOR UPDATE',
      [evento, localidad]
    );
    if (rows.length === 0) {
      await connection.rollback();
      return res.status(404).json({ message: 'No existe boletería para ese evento/localidad' });
    }

    const boleta = rows[0];
    if (boleta.boletas_disponibles < cantidad) {
      await connection.rollback();
      return res.status(400).json({ message: `No hay suficientes boletas. Disponibles: ${boleta.boletas_disponibles}` });
    }

    const valor_total = Number(boleta.valor) * Number(cantidad);

    // insertar compra con estado 'exitosa'
    const [[usuarioRow]] = await connection.query('SELECT numero_documento FROM usuarios WHERE id = ?', [usuario]);
    const numero_documento = usuarioRow ? usuarioRow.numero_documento : '';

    const [ins] = await connection.query(
      `INSERT INTO compras (usuario, numero_documento, evento, localidad, cantidad, valor_total, metodo_pago, estado)
       VALUES (?, ?, ?, ?, ?, ?, ?, 'exitosa')`,
      [usuario, numero_documento, evento, localidad, cantidad, valor_total, metodo_pago]
    );

    await connection.query(
      'UPDATE boleteria SET boletas_disponibles = boletas_disponibles - ? WHERE codigo = ?',
      [cantidad, boleta.codigo]
    );

    await connection.commit();

    res.status(201).json({
      message: 'Compra realizada con éxito',
      compra_id: ins.insertId,
      valor_total
    });
  } catch (error) {
    await connection.rollback();
    console.error('Error al comprar boletas:', error);
    res.status(500).json({ message: 'Error procesando la compra', error: error.message });
  } finally {
    connection.release();
  }
};

// Cancelar compra (solo usuario propietario o admin) -> devuelve boletas a inventario si fue exitosa
export const cancelarCompra = async (req, res) => {
  const connection = await pool.getConnection();
  try {
    const { compra_id } = req.body;
    if (!compra_id) return res.status(400).json({ message: 'compra_id es requerido' });

    // obtener compra
    const [rows] = await connection.query('SELECT * FROM compras WHERE id = ?', [compra_id]);
    if (rows.length === 0) return res.status(404).json({ message: 'Compra no encontrada' });

    const compra = rows[0];

    // verificar permiso: propietario o admin
    const requesterId = req.user.id;
    const requesterRole = req.user.rol;
    if (requesterRole !== 'admin' && Number(compra.usuario) !== Number(requesterId)) {
      return res.status(403).json({ message: 'No tienes permisos para cancelar esta compra' });
    }

    if (compra.estado === 'cancelada') return res.status(400).json({ message: 'Compra ya cancelada' });

    await connection.beginTransaction();

    // si la compra estaba 'exitosa', devolver boletas al inventario
    if (compra.estado === 'exitosa') {
      await connection.query(
        'UPDATE boleteria SET boletas_disponibles = boletas_disponibles + ? WHERE evento = ? AND localidad = ?',
        [compra.cantidad, compra.evento, compra.localidad]
      );
    }

    // actualizar estado de la compra
    await connection.query('UPDATE compras SET estado = ? WHERE id = ?', ['cancelada', compra_id]);

    await connection.commit();
    res.json({ message: 'Compra cancelada correctamente' });
  } catch (error) {
    await connection.rollback();
    console.error('Error cancelar compra:', error);
    res.status(500).json({ message: 'Error cancelando la compra' });
  } finally {
    connection.release();
  }
};

// historial con filtros (por evento o fecha)
export const historialCompras = async (req, res) => {
  try {
    const usuario = req.user.id;
    const { evento, fecha } = req.query;
    const filtros = ['c.usuario = ?'];
    const params = [usuario];

    if (evento) {
      filtros.push('c.evento = ?');
      params.push(evento);
    }
    if (fecha) {
      // buscar por fecha exacta (yyyy-mm-dd)
      filtros.push('DATE(c.fecha_compra) = ?');
      params.push(fecha);
    }

    const where = filtros.length ? `WHERE ${filtros.join(' AND ')}` : '';

    const sql = `
      SELECT c.id, e.nombre AS evento, l.nombre AS localidad, c.cantidad, c.valor_total, c.metodo_pago, c.estado,
             DATE_FORMAT(c.fecha_compra, '%Y-%m-%d %H:%i:%s') AS fecha_compra
      FROM compras c
      JOIN eventos e ON e.codigo = c.evento
      JOIN localidades l ON l.codigo_localidad = c.localidad
      ${where}
      ORDER BY c.fecha_compra DESC
    `;

    const [rows] = await pool.query(sql, params);
    res.json(rows);
  } catch (error) {
    console.error('Error historialCompras:', error);
    res.status(500).json({ message: 'Error obteniendo historial' });
  }
};

