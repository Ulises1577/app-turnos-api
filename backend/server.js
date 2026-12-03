import express from 'express';
import mongoose from 'mongoose';
import path from 'path';
import { fileURLToPath } from 'url';
import swaggerUi from 'swagger-ui-express';
import YAML from 'yamljs';
import apiRouter from './api/router.js';
import config from './config.js'; 
import logMiddleware from './middlewares/log_middleware.js';
import errorMiddleware from './middlewares/error_middleware.js';
import cors from 'cors';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const swaggerDocument = YAML.load(path.join(__dirname, 'docs', 'swagger.yaml'));

//Creammos la instancia de express
const app = express();

app.use(express.json());
app.use(cors({
    exposedHeaders: ['Authorization']
})); //Habilitamos el CORS para que el frontend pueda hacer peticiones al backend y leer headers
app.use(logMiddleware); //Registramos la peticion chango        
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerDocument));
app.use('/api', apiRouter); //Rutas con prefijo /api
app.use('/', apiRouter); //Compatibilidad con rutas directas
app.use(errorMiddleware); //Registramos los erroress

async function StartServer() {
    try {
        console.log('Conectando a la base de datos...');

        await mongoose.connect(config.dbConnection);
        console.log('Conexion a la base de datos establecida');

        app.listen(config.port, () => {
            console.log(`Servidor escuchando en el puerto ${config.port}`);
        });
    } catch (error) {
        console.error('Error al iniciar el servidor:', error.message);
        process.exit(1);
    }
}

StartServer();