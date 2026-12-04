const { randomUUID } = require('node:crypto');

// "Base de datos" simulada en memoria (se vacía al reiniciar el servidor)
let tasks = [];

const obtenerTodas = () => tasks;

const crearTarea = ({ titulo, prioridad }) => {
  const nueva = {
    id: randomUUID(),
    titulo,
    prioridad,
    completada: false,
    creadaEn: new Date().toISOString(),
  };
  tasks.push(nueva);
  return nueva;
};

const actualizarTarea = (id, cambios) => {
  const tarea = tasks.find((t) => t.id === id);
  if (!tarea) throw new Error('NOT_FOUND');
  Object.assign(tarea, cambios);
  return tarea;
};

const eliminarTarea = (id) => {
  const indice = tasks.findIndex((t) => t.id === id);
  if (indice === -1) throw new Error('NOT_FOUND');
  tasks.splice(indice, 1);
};

module.exports = { obtenerTodas, crearTarea, actualizarTarea, eliminarTarea };