import express from "express";
import { actualizarPerfil, obtenerPerfil, listarUsuarios } from "../controllers/controller.usuario.js";
import { verificarToken, isAdmin } from "../middleware/autentication.js";

const router = express.Router();

router.get("/perfil", verificarToken, obtenerPerfil);


router.put("/perfil", verificarToken, actualizarPerfil);


router.get("/", verificarToken, isAdmin, listarUsuarios);


export default router;
