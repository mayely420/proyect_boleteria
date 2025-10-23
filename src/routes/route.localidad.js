import { Router } from "express";

import {
    crear,
    listarLocalidades

} from '../controllers/controller.localidad.js';

const router = Router();

router.post('/crear', crear);
router.get('/listar',listarLocalidades)


export default router;


