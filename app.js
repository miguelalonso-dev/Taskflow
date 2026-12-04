// TaskFlow - lógica principal
// Las tareas ya no se guardan en localStorage: viven en el servidor (carpeta server/).
// Toda la comunicación de red está en src/api/client.js (objeto "api").

const MAX_LENGTH = 120;
const MIN_LENGTH = 3;

/**
 * @typedef {Object} Task
 * @property {string} id - Identificador único (lo genera el servidor).
 * @property {string} text - Texto de la tarea.
 * @property {boolean} done - Si está completada.
 * @property {string} createdAt - Fecha de creación en formato ISO.
 */

/** Estado de la aplicación. */
const state = {
  tasks: [],          // copia local de lo que ha devuelto el servidor
  status: 'loading',  // 'loading' | 'ready' | 'error'
  loadError: '',      // mensaje si falla la carga
  filter: 'all',      // 'all' | 'pending' | 'done'
  search: '',
};

// Elementos del DOM
const form = document.getElementById('taskForm');
const input = document.getElementById('taskInput');
const submitBtn = form.querySelector('button[type="submit"]');
const errorMsg = document.getElementById('errorMsg');
const successMsg = document.getElementById('successMsg');
const list = document.getElementById('taskList');
const searchInput = document.getElementById('searchInput');
const filterButtons = document.querySelectorAll('[data-filter]');
const counter = document.getElementById('counter');
const clearDoneBtn = document.getElementById('clearDone');

/* ---------- Validación ---------- */

/**
 * Comprueba que el texto de una tarea es válido antes de enviarlo.
 * (El servidor también valida: esto solo evita peticiones inútiles.)
 * @param {string} text
 * @param {Task[]} tasks - Tareas actuales, para evitar duplicados.
 * @param {string|null} [ignoreId=null] - Id a ignorar (al editar).
 * @returns {string|null} Mensaje de error, o null si es válido.
 */
function validateTaskText(text, tasks, ignoreId = null) {
  const clean = text.trim();
  if (!clean) return 'La tarea no puede estar vacía';
  if (clean.length < MIN_LENGTH) return `Mínimo ${MIN_LENGTH} caracteres`;
  if (clean.length > MAX_LENGTH) return `Máximo ${MAX_LENGTH} caracteres`;

  const repeated = tasks.some(
    (t) => t.id !== ignoreId && normalize(t.text) === normalize(clean)
  );
  if (repeated) return 'Ya tienes una tarea con ese texto';

  return null;
}

/**
 * Muestra un mensaje de error debajo del formulario. Sin texto, lo oculta.
 * @param {string} [message='']
 */
function showError(message = '') {
  errorMsg.textContent = message;
  errorMsg.hidden = !message;
}

let successTimeout;

/** Muestra el mensaje de confirmación durante dos segundos. */
function showAddedMessage() {
  clearTimeout(successTimeout);
  successMsg.hidden = false;
  successTimeout = setTimeout(() => {
    successMsg.hidden = true;
  }, 2000);
}

/* ---------- Búsqueda y filtros ---------- */

/**
 * Pasa un texto a minúsculas y le quita las tildes para poder comparar.
 * @param {string} text
 * @returns {string}
 */
function normalize(text) {
  return text.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
}

/**
 * @param {Task[]} tasks
 * @param {string} query
 * @returns {Task[]}
 */
function searchTasks(tasks, query) {
  const q = normalize(query.trim());
  if (!q) return tasks;
  return tasks.filter((t) => normalize(t.text).includes(q));
}

/**
 * @param {Task[]} tasks
 * @param {'all'|'pending'|'done'} filter
 * @returns {Task[]}
 */
function filterTasks(tasks, filter) {
  if (filter === 'pending') return tasks.filter((t) => !t.done);
  if (filter === 'done') return tasks.filter((t) => t.done);
  return tasks;
}

/** @returns {Task[]} Las tareas que se ven con el filtro y la búsqueda actuales. */
function visibleTasks() {
  return searchTasks(filterTasks(state.tasks, state.filter), state.search);
}

/* ---------- Acciones (asíncronas: hablan con el servidor) ---------- */

/** Pide las tareas al servidor y gestiona los estados cargando / éxito / error. */
async function loadTasks() {
  state.status = 'loading';
  render();
  try {
    state.tasks = await api.getTasks();
    state.status = 'ready';
  } catch (err) {
    state.status = 'error';
    state.loadError = err.message;
  }
  render();
}

/** Sustituye en el estado una tarea por su versión actualizada. */
function replaceTask(updated) {
  state.tasks = state.tasks.map((t) => (t.id === updated.id ? updated : t));
}

/**
 * Añade una tarea nueva.
 * @param {string} text
 * @returns {Promise<string|null>} Error o null si se añadió.
 */
async function addTask(text) {
  const error = validateTaskText(text, state.tasks);
  if (error) return error;
  try {
    const task = await api.createTask(text.trim());
    state.tasks.push(task);
    return null;
  } catch (err) {
    return err.message; // p. ej. un 400 o un 500 del servidor
  }
}

/** Cambia una tarea entre completada y pendiente. */
async function toggleTask(id) {
  const task = state.tasks.find((t) => t.id === id);
  if (!task) return;
  try {
    replaceTask(await api.updateTask(id, { done: !task.done }));
    showError();
  } catch (err) {
    showError(err.message);
  }
}

/** Borra una tarea. */
async function deleteTask(id) {
  try {
    await api.deleteTask(id);
    state.tasks = state.tasks.filter((t) => t.id !== id);
    showError();
  } catch (err) {
    showError(err.message);
  }
}

/**
 * Cambia el texto de una tarea.
 * @returns {Promise<string|null>} Error o null si se guardó.
 */
async function editTask(id, newText) {
  const task = state.tasks.find((t) => t.id === id);
  if (task && task.text === newText.trim()) return null; // no ha cambiado nada

  const error = validateTaskText(newText, state.tasks, id);
  if (error) return error;
  try {
    replaceTask(await api.updateTask(id, { text: newText.trim() }));
    return null;
  } catch (err) {
    return err.message;
  }
}

/** Borra todas las tareas completadas y recarga la lista desde el servidor. */
async function clearDone() {
  const done = state.tasks.filter((t) => t.done);
  try {
    await Promise.all(done.map((t) => api.deleteTask(t.id)));
    showError();
  } catch (err) {
    showError(err.message);
  }
  await loadTasks();
}

/* ---------- Pintar ---------- */

const MONTHS_SHORT = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];

/**
 * Fecha corta ("3 dic 2026") si createdAt es una fecha válida.
 * @param {unknown} value
 * @returns {string}
 */
function formatCreatedAt(value) {
  if (typeof value !== 'string') return '';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '';
  return `${date.getDate()} ${MONTHS_SHORT[date.getMonth()]} ${date.getFullYear()}`;
}

/**
 * Crea el <li> de una tarea (con textContent para que no se pueda meter HTML).
 * @param {Task} task
 * @returns {HTMLLIElement}
 */
function createTaskElement(task) {
  const li = document.createElement('li');
  li.className = 'task' + (task.done ? ' task--done' : '');
  li.dataset.id = task.id;

  const checkbox = document.createElement('input');
  checkbox.type = 'checkbox';
  checkbox.checked = task.done;
  checkbox.className = 'task__check';
  checkbox.setAttribute('aria-label', 'Marcar como completada');

  const body = document.createElement('div');
  body.className = 'task__body';

  const span = document.createElement('span');
  span.className = 'task__text';
  span.textContent = task.text;
  span.title = 'Doble clic para editar';
  body.append(span);

  const createdLabel = formatCreatedAt(task.createdAt);
  if (createdLabel) {
    const date = document.createElement('span');
    date.className = 'task__date';
    date.textContent = createdLabel;
    body.append(date);
  }

  const del = document.createElement('button');
  del.className = 'task__delete';
  del.textContent = '✕';
  del.setAttribute('aria-label', 'Borrar tarea');

  li.append(checkbox, body, del);
  return li;
}

/**
 * Crea un <li> con un mensaje (lista vacía, cargando o error).
 * @param {string} text
 * @param {string} className
 */
function createMessageItem(text, className) {
  const li = document.createElement('li');
  li.className = className;
  li.textContent = text;
  return li;
}

/** Vuelve a pintar la lista según el estado actual. */
function render() {
  list.innerHTML = '';
  list.setAttribute('aria-busy', String(state.status === 'loading'));

  if (state.status === 'loading') {
    // Estado de carga: la petición está viajando al servidor
    list.append(createMessageItem('Cargando tareas…', 'empty empty--loading'));
  } else if (state.status === 'error') {
    // Estado de error: el servidor está apagado o ha devuelto un error
    const li = createMessageItem(state.loadError, 'empty empty--error');
    const retry = document.createElement('button');
    retry.type = 'button';
    retry.className = 'link';
    retry.textContent = 'Reintentar';
    retry.addEventListener('click', loadTasks);
    li.append(' ', retry);
    list.append(li);
  } else {
    // Estado de éxito: pintamos las tareas
    const tasks = visibleTasks();
    if (tasks.length === 0) {
      list.append(createMessageItem(
        state.search ? 'No hay tareas que coincidan con la búsqueda' : 'No tienes tareas. ¡Añade la primera!',
        'empty'
      ));
    } else {
      tasks.forEach((t) => list.append(createTaskElement(t)));
    }
  }

  const all = state.tasks;
  const pending = all.filter((t) => !t.done).length;
  counter.textContent = state.status === 'ready'
    ? `${pending} pendiente${pending === 1 ? '' : 's'} de ${all.length}`
    : '';
  clearDoneBtn.hidden = state.status !== 'ready' || !all.some((t) => t.done);

  filterButtons.forEach((btn) =>
    btn.classList.toggle('active', btn.dataset.filter === state.filter)
  );
}

/* ---------- Edición inline ---------- */

/**
 * Convierte el texto de una tarea en un input para editarla.
 * Enter guarda, Escape cancela y al perder el foco también guarda.
 * @param {HTMLLIElement} li
 */
function startEditing(li) {
  const id = li.dataset.id;
  const span = li.querySelector('.task__text');
  if (!span) return;

  const editInput = document.createElement('input');
  editInput.className = 'task__edit';
  editInput.value = span.textContent;
  editInput.maxLength = MAX_LENGTH;
  span.replaceWith(editInput);
  editInput.focus();
  editInput.select();

  let finished = false;

  const finish = async (save) => {
    if (finished) return;
    finished = true;

    if (save) {
      const error = await editTask(id, editInput.value);
      if (error) {
        showError(error);
        finished = false;
        editInput.focus();
        return;
      }
    }
    showError();
    render();
  };

  editInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') finish(true);
    if (e.key === 'Escape') finish(false);
  });
  editInput.addEventListener('blur', () => finish(true));
}

/* ---------- Eventos ---------- */

form.addEventListener('submit', async (e) => {
  e.preventDefault();

  // Mientras la petición viaja, bloqueamos el botón para no crear duplicados
  submitBtn.disabled = true;
  submitBtn.textContent = 'Añadiendo…';
  const error = await addTask(input.value);
  submitBtn.disabled = false;
  submitBtn.textContent = 'Añadir';

  if (error) {
    showError(error);
    return;
  }
  showError();
  input.value = '';
  showAddedMessage();
  render();
});

input.addEventListener('input', () => showError());

// Delegación de eventos: un solo listener para toda la lista
list.addEventListener('click', async (e) => {
  const li = e.target.closest('.task');
  if (!li) return;
  const id = li.dataset.id;

  if (e.target.matches('.task__check')) {
    e.target.disabled = true;
    await toggleTask(id);
    render();
  } else if (e.target.matches('.task__delete')) {
    e.target.disabled = true;
    await deleteTask(id);
    render();
  }
});

list.addEventListener('dblclick', (e) => {
  const li = e.target.closest('.task');
  if (li && e.target.matches('.task__text')) startEditing(li);
});

searchInput.addEventListener('input', () => {
  state.search = searchInput.value;
  render();
});

filterButtons.forEach((btn) =>
  btn.addEventListener('click', () => {
    state.filter = btn.dataset.filter;
    render();
  })
);

clearDoneBtn.addEventListener('click', clearDone);

// Al abrir la página: pedir las tareas al servidor
loadTasks();