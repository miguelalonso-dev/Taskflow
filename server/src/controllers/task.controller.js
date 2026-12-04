const taskService = require('../services/task.service');

const PRIORIDADES = ['alta', 'media', 'baja'];

// GET /api/v1/tasks
const obtenerTodas = (req, res) => {
  res.status(200).json(taskService.obtenerTodas());
};

// POST /api/v1/tasks
const crearTarea = (req, res) => {
  const { titulo, prioridad = 'media' } = req.body ?? {};

  if (typeof titulo !== 'string' || titulo.trim().length < 3) {
    return res.status(400).json({ error: 'El título es obligatorio y debe tener al menos 3 caracteres.' });
  }
  if (!PRIORIDADES.includes(prioridad)) {
    return res.status(400).json({ error: 'La prioridad debe ser alta, media o baja.' });
  }

  const nueva = taskService.crearTarea({ titulo: titulo.trim(), prioridad });
  res.status(201).json(nueva);
};

// PATCH /api/v1/tasks/:id
const actualizarTarea = (req, res) => {
  const { completada } = req.body ?? {};

  if (typeof completada !== 'boolean') {
    return res.status(400).json({ error: 'El campo "completada" debe ser true o false.' });
  }

  const tarea = taskService.actualizarTarea(req.params.id, { completada });
  res.status(200).json(tarea);
};

// DELETE /api/v1/tasks/:id
const eliminarTarea = (req, res) => {
  taskService.eliminarTarea(req.params.id);
  res.status(204).send();
};

module.exports = { obtenerTodas, crearTarea, actualizarTarea, eliminarTarea };