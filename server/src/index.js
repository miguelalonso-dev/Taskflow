const { port } = require('./config/env'); // lo primero: la configuración
const express = require('express');
const cors = require('cors');

const app = express();

// Middlewares globales (los "porteros")
app.use(cors());          // permite peticiones desde tu frontend
app.use(express.json());  // convierte el JSON que llega en req.body

// Ruta de prueba para ver que todo funciona
app.get('/api/v1/health', (req, res) => {
  res.json({ ok: true });
});

app.listen(port, () => {
  console.log(`Servidor escuchando en http://localhost:${port}`);
});