// Capa de red del frontend: el único archivo que sabe hablar con el servidor.
// Traduce entre el formato del servidor (titulo, completada, creadaEn)
// y el que usa la interfaz (text, done, createdAt).

const API_URL = 'http://localhost:3000/api/v1/tasks';

/**
 * Convierte una tarea del servidor al formato de la interfaz.
 * @param {{id: string, titulo: string, completada: boolean, creadaEn: string, prioridad: string}} t
 */
function fromApi(t) {
  return { id: t.id, text: t.titulo, done: t.completada, createdAt: t.creadaEn, priority: t.prioridad };
}

/**
 * Hace una petición HTTP y gestiona los errores en un solo sitio.
 * - Si el servidor no responde (apagado, sin red) lanza un error claro.
 * - Si responde con 4xx o 5xx lanza el mensaje "error" que manda el servidor.
 * @param {string} url
 * @param {RequestInit} [options]
 */
async function request(url, options = {}) {
  let res;
  try {
    res = await fetch(url, {
      ...options,
      headers: { 'Content-Type': 'application/json', ...options.headers },
    });
  } catch {
    throw new Error('No se puede conectar con el servidor. ¿Está encendido?');
  }

  if (res.status === 204) return null; // borrado correcto: no hay cuerpo

  const data = await res.json().catch(() => null);
  if (!res.ok) {
    throw new Error(data?.error || `Error ${res.status} del servidor`);
  }
  return data;
}

const api = {
  /** GET: todas las tareas */
  async getTasks() {
    const data = await request(API_URL);
    return data.map(fromApi);
  },

  /** POST: crea una tarea */
  async createTask(text) {
    const data = await request(API_URL, {
      method: 'POST',
      body: JSON.stringify({ titulo: text }),
    });
    return fromApi(data);
  },

  /** PATCH: cambia el texto y/o el estado de una tarea */
  async updateTask(id, changes) {
    const body = {};
    if ('text' in changes) body.titulo = changes.text;
    if ('done' in changes) body.completada = changes.done;
    const data = await request(`${API_URL}/${encodeURIComponent(id)}`, {
      method: 'PATCH',
      body: JSON.stringify(body),
    });
    return fromApi(data);
  },

  /** DELETE: borra una tarea */
  async deleteTask(id) {
    await request(`${API_URL}/${encodeURIComponent(id)}`, { method: 'DELETE' });
  },
};