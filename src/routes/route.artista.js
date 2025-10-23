import { Router } from "express";
import { verificarToken } from '../middleware/autentication.js';
import {
    registrar,
    asociarArtistaEvento,
    listarArtistas
    

} from '../controllers/controller.artistas.js';

const router = Router();

router.post('/registrar', registrar);
router.get('/asociar',asociarArtistaEvento)
router.get('/listar',listarArtistas)
router.post('/asociar', verificarToken, asociarArtistaEvento);



export default router;










