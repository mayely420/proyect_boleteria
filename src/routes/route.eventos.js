import { Router } from "express";


import {
    listarEventos,
    listarEventosDisponibles,
    registrar

} from '../controllers/controller.eventos.js';

const router = Router();

router.post('/registrar', registrar);
router.get('/listar',listarEventos)
router.get('/listarEventos',listarEventosDisponibles)




export default router;
