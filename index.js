import express from 'express';
import cors from 'cors';
import fs from 'fs';
import { getJoyas } from './queries.js';
import { getJoyasConFiltros } from './queries.js';
import path from 'path';

const app = express();
const PORT = 3000;

app.use(cors());
app.use(express.json());


// CREATE TABLE inventario (id SERIAL, nombre VARCHAR(50), categoria VARCHAR(50), metal VARCHAR(50), precio INT, stock INT);


// me crea la carpeta logs si no existe
const logFile = path.join(process.cwd(), 'logs.txt');

// Middleware para registrar las solicitudes en un archivo de texto

app.use((req, res, next) => {
  const now = new Date().toISOString();
  const log = `[${now}] ${req.method} ${req.originalUrl}\n`;

  fs.appendFile(logFile, log, (err) => {
    if (err) console.error('Error al escribir el log:', err);
  });

  console.log(log.trim());
  next();
});



app.listen(PORT, async () => {
  console.log(`Server is running on http://localhost:${PORT}`);
});

app.get('/joyas', async (req, res) => {
  try {
    const joyas = await getJoyas(req.query);
    res.json(joyas);
  } catch (error) {
    console.error('Error al obtener joyas:', error);
    res.status(500).json({ error: 'Error al obtener joyas' });
  }
});

app.get('/joyas/filtros', async (req, res) => {
    const { precio_min, precio_max, categoria, metal, limit = 10, page = 0, order_by = 'id_ASC' } = req.query;
    
    
    const precioMin = precio_min ? parseFloat(precio_min) : undefined;
    const precioMax = precio_max ? parseFloat(precio_max) : undefined;

    // Validar que 'precio_min' y 'precio_max' sean números válidos para eos esta el parseFloat

    if ((precioMin && isNaN(precioMin)) || (precioMax && isNaN(precioMax))) {
        return res.status(400).json({ message: 'Los valores de precio deben ser números válidos.' });
    }

    // Verificar y dividir el 'order_by' (campo y dirección de orden)

    const [nombre, orden] = order_by.split('_');
    if (!nombre || !orden || !['ASC', 'DESC'].includes(orden)) {
        return res.status(400).json({ message: 'El parámetro order_by no es válido.' });
    }
    try {
        const joyas = await getJoyasConFiltros(precioMin, precioMax, categoria, metal, parseInt(limit), parseInt(page), `${nombre}_${orden}`);
        res.json(joyas);
    } catch (error) {
        console.error('Error al obtener joyas:', error);  // Para depuración
        res.status(500).json({ message: 'Error al obtener joyas' });
    }
});

// el desafio pedia solo pedia get con filtros
// se dejan hechas las rutas de post, put y delete pero no estan pedidas en el desafio
