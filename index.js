
import express from "express";
import bodyParser from "body-parser";
import eventos from './src/routes/route.eventos.js';  
import localidad from './src/routes/route.localidad.js';
import artista from './src/routes/route.artista.js';
import boleteria from './src/routes/route.boleteria.js';
import usuario from './src/routes/route.usuario.js';
import auth from './src/routes/route.auth.js'
import dotenv from "dotenv";
import cors from "cors";


const servidor = express();

servidor.use(bodyParser.json());
servidor.use(bodyParser.urlencoded({ urlencoded: false })); 

servidor.use('/eventos',eventos);   
servidor.use('/localidad',localidad);   
servidor.use('/artista',artista);
servidor.use('/boleteria',boleteria);  
servidor.use('/usuario',usuario);
servidor.use('/usua',auth)

dotenv.config();
const app = express();
app.use(cors());
app.use(express.json());

servidor.use(express.static('src/public'));



servidor.listen(3000, () => {
    console.log('Servidor corriendo en el puerto 3000');
});




