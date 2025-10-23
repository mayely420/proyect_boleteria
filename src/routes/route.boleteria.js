import express from 'express';
import { registrar,  } from '../controllers/controller.boleteria.js';
import { verificarToken, isAdmin } from '../middleware/autentication.js';

const router = express.Router();

router.post('/', verificarToken, isAdmin, registrar);


export default router;
