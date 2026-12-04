const { port } = require('./config/env');
const express = require('express');
const cors = require('cors');
const logger = require('./middlewares/logger.middleware');
const taskRoutes = require('./routes/task.routes');

const app = express();

// 1. Middlewares globales (se ejecutan en este orden)
app.use(cors());          // seguridad: permite peticiones desde el frontend
app.use(express.json());  // parseo: JSON -> req.body
app.use(logger);          // auditoría: registra cada petición

// 2. Rutas
app.get('/api/v1/health', (req, res) => {
  res.json({ ok: true });
});
app.use('/api/v1/tasks', taskRoutes);

// 3. Ruta no encontrada
app.use((req, res) => {
  res.status(404).json({ error: 'Ruta no encontrada' });
});

// 4. Middleware global de errores (4 parámetros, SIEMPRE el último)
app.use((err, req, res, next) => {
  if (err.message === 'NOT_FOUND') {
    return res.status(404).json({ error: 'Tarea no encontrada' });
  }

  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({ error: 'El cuerpo de la petición no es un JSON válido' });
  }

  console.error(err);
  res.status(500).json({ error: 'Error interno del servidor' });
});

app.listen(port, (error) => {
  if (error) {
    console.error(`No se pudo arrancar el servidor en el puerto ${port}:`, error.message);
    process.exit(1);
  }
  console.log(`Servidor escuchando en http://localhost:${port}`);
});