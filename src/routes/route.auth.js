
import express from 'express';
import { verificarToken } from '../middleware/autentication.js';

import {
    registrarUsuario,
    login,
    perfilUsuario

}from '../controllers/contoller.auth.js';


const router = express.Router();

router.post('/registrar', registrarUsuario);
router.post('/login',verificarToken, login);
router.get('/perfil', verificarToken, perfilUsuario);


export default router;

