import express from 'express';
import { comprarBoletas, historialCompras, cancelarCompra } from '../controllers/controller.comprar.js';
import { verificarToken } from '../middleware/autentication.js';

const router = express.Router();

router.post('/', verificarToken, comprarBoletas);
router.get('/', verificarToken, historialCompras);
router.post('/cancelar', verificarToken, cancelarCompra);

export default router;
