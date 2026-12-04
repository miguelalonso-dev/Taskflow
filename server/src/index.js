const { port } = require('./config/env');
const express = require('express');
const cors = require('cors');
const taskRoutes = require('./routes/task.routes');

const app = express();

// Middlewares globales
app.use(cors());
app.use(express.json());

// Ruta de prueba
app.get('/api/v1/health', (req, res) => {
  res.json({ ok: true });
});

// Rutas de tareas
app.use('/api/v1/tasks', taskRoutes);

app.listen(port, (error) => {
  if (error) {
    console.error(`No se pudo arrancar el servidor en el puerto ${port}:`, error.message);
    process.exit(1);
  }
  console.log(`Servidor escuchando en http://localhost:${port}`);
});