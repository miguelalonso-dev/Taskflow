const taskService = require('../services/task.service');

const PRIORIDADES = ['alta', 'media', 'baja'];
const MIN_TITULO = 3;
const MAX_TITULO = 120;

// Devuelve un mensaje de error si el título no es válido, o null si lo es
const validarTitulo = (titulo) => {
  if (typeof titulo !== 'string' || titulo.trim().length < MIN_TITULO) {
    return `El título es obligatorio y debe tener al menos ${MIN_TITULO} caracteres.`;
  }
  if (titulo.trim().length > MAX_TITULO) {
    return `El título no puede tener más de ${MAX_TITULO} caracteres.`;
  }
  return null;
};

// GET /api/v1/tasks
const obtenerTodas = (req, res) => {
  res.status(200).json(taskService.obtenerTodas());
};

// POST /api/v1/tasks
const crearTarea = (req, res) => {
  const { titulo, prioridad = 'media' } = req.body ?? {};

  const errorTitulo = validarTitulo(titulo);
  if (errorTitulo) {
    return res.status(400).json({ error: errorTitulo });
  }
  if (!PRIORIDADES.includes(prioridad)) {
    return res.status(400).json({ error: 'La prioridad debe ser alta, media o baja.' });
  }

  const nueva = taskService.crearTarea({ titulo: titulo.trim(), prioridad });
  res.status(201).json(nueva);
};

// PATCH /api/v1/tasks/:id  (se puede cambiar el título, el estado o ambos)
const actualizarTarea = (req, res) => {
  const { titulo, completada } = req.body ?? {};
  const cambios = {};

  if (titulo !== undefined) {
    const errorTitulo = validarTitulo(titulo);
    if (errorTitulo) {
      return res.status(400).json({ error: errorTitulo });
    }
    cambios.titulo = titulo.trim();
  }

  if (completada !== undefined) {
    if (typeof completada !== 'boolean') {
      return res.status(400).json({ error: 'El campo "completada" debe ser true o false.' });
    }
    cambios.completada = completada;
  }

  if (Object.keys(cambios).length === 0) {
    return res.status(400).json({ error: 'Envía al menos "titulo" o "completada".' });
  }

  const tarea = taskService.actualizarTarea(req.params.id, cambios);
  res.status(200).json(tarea);
};

// DELETE /api/v1/tasks/:id
const eliminarTarea = (req, res) => {
  taskService.eliminarTarea(req.params.id);
  res.status(204).send();
};

module.exports = { obtenerTodas, crearTarea, actualizarTarea, eliminarTarea };