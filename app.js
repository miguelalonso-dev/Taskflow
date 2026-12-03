// TaskFlow - lógica principal
// Refactorizado con ayuda de IA (ver docs/ai/refactor-y-mcp.md)

const STORAGE_KEY = 'tasks';
const MAX_LENGTH = 120;

/**
 * @typedef {Object} Task
 * @property {number} id - Identificador único (timestamp).
 * @property {string} text - Texto de la tarea.
 * @property {boolean} done - Si está completada.
 * @property {string} createdAt - Fecha de creación en formato ISO.
 */

/** Estado de la vista: filtro activo y texto de búsqueda. */
const state = {
  filter: 'all', // 'all' | 'pending' | 'done'
  search: '',
};

// Elementos del DOM
const form = document.getElementById('taskForm');
const input = document.getElementById('taskInput');
const errorMsg = document.getElementById('errorMsg');
const successMsg = document.getElementById('successMsg');
const list = document.getElementById('taskList');
const searchInput = document.getElementById('searchInput');
const filterButtons = document.querySelectorAll('[data-filter]');
const counter = document.getElementById('counter');
const clearDoneBtn = document.getElementById('clearDone');

/* ---------- Datos ---------- */

/**
 * Lee las tareas guardadas en localStorage.
 * Si no hay nada o el JSON está roto devuelve un array vacío.
 * @returns {Task[]}
 */
function loadTasks() {
  try {
    const data = JSON.parse(localStorage.getItem(STORAGE_KEY));
    return Array.isArray(data) ? data : [];
  } catch {
    return [];
  }
}

/**
 * Guarda la lista de tareas en localStorage.
 * @param {Task[]} tasks
 */
function saveTasks(tasks) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
}

/* ---------- Validación ---------- */

/**
 * Comprueba que el texto de una tarea es válido.
 * @param {string} text - Texto escrito por el usuario.
 * @param {Task[]} tasks - Tareas actuales, para evitar duplicados.
 * @param {number|null} [ignoreId=null] - Id a ignorar (al editar una tarea).
 * @returns {string|null} Mensaje de error, o null si es válido.
 */
function validateTaskText(text, tasks, ignoreId = null) {
  const clean = text.trim();
  if (!clean) return 'La tarea no puede estar vacía';
  if (clean.length > MAX_LENGTH) return `Máximo ${MAX_LENGTH} caracteres`;

  const repeated = tasks.some(
    (t) => t.id !== ignoreId && normalize(t.text) === normalize(clean)
  );
  if (repeated) return 'Ya tienes una tarea con ese texto';

  return null;
}

/**
 * Muestra un mensaje de error debajo del formulario.
 * Si se pasa un texto vacío, lo oculta.
 * @param {string} [message='']
 */
function showError(message = '') {
  errorMsg.textContent = message;
  errorMsg.hidden = !message;
}

let successTimeout;

/**
 * Muestra el mensaje de confirmación durante dos segundos.
 */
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
  return text.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
}

/**
 * Filtra las tareas cuyo texto contiene la búsqueda (sin mayúsculas ni tildes).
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
 * Filtra las tareas según su estado.
 * @param {Task[]} tasks
 * @param {'all'|'pending'|'done'} filter
 * @returns {Task[]}
 */
function filterTasks(tasks, filter) {
  if (filter === 'pending') return tasks.filter((t) => !t.done);
  if (filter === 'done') return tasks.filter((t) => t.done);
  return tasks;
}

/**
 * Devuelve las tareas que se deben ver aplicando filtro y búsqueda a la vez.
 * @returns {Task[]}
 */
function visibleTasks() {
  return searchTasks(filterTasks(loadTasks(), state.filter), state.search);
}

/* ---------- Acciones ---------- */

/**
 * Añade una tarea nueva.
 * @param {string} text
 * @returns {string|null} Error de validación o null si se añadió.
 */
function addTask(text) {
  const tasks = loadTasks();
  const error = validateTaskText(text, tasks);
  if (error) return error;

  tasks.push({ id: Date.now(), text: text.trim(), done: false, createdAt: new Date().toISOString() });
  saveTasks(tasks);
  return null;
}

/**
 * Cambia una tarea entre completada y pendiente.
 * @param {number} id
 */
function toggleTask(id) {
  const tasks = loadTasks().map((t) => (t.id === id ? { ...t, done: !t.done } : t));
  saveTasks(tasks);
}

/**
 * Borra una tarea.
 * @param {number} id
 */
function deleteTask(id) {
  saveTasks(loadTasks().filter((t) => t.id !== id));
}

/**
 * Cambia el texto de una tarea.
 * @param {number} id
 * @param {string} newText
 * @returns {string|null} Error de validación o null si se guardó.
 */
function editTask(id, newText) {
  const tasks = loadTasks();
  const error = validateTaskText(newText, tasks, id);
  if (error) return error;

  saveTasks(tasks.map((t) => (t.id === id ? { ...t, text: newText.trim() } : t)));
  return null;
}

/** Borra todas las tareas completadas. */
function clearDone() {
  saveTasks(loadTasks().filter((t) => !t.done));
}

/* ---------- Pintar ---------- */

const MONTHS_SHORT = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];

/**
 * Fecha corta ("3 dic 2026") solo si createdAt es una cadena de fecha válida.
 * Las tareas antiguas guardan un número o no tienen el campo: en ese caso no hay fecha.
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
 * Crea el <li> de una tarea.
 * Uso textContent en vez de innerHTML para que no se pueda meter HTML en las tareas.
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

/** Vuelve a pintar la lista según el estado actual. */
function render() {
  const tasks = visibleTasks();
  list.innerHTML = '';

  if (tasks.length === 0) {
    const empty = document.createElement('li');
    empty.className = 'empty';
    empty.textContent = state.search
      ? 'No hay tareas que coincidan con la búsqueda'
      : 'No tienes tareas. ¡Añade la primera!';
    list.append(empty);
  } else {
    tasks.forEach((t) => list.append(createTaskElement(t)));
  }

  const all = loadTasks();
  const pending = all.filter((t) => !t.done).length;
  counter.textContent = `${pending} pendiente${pending === 1 ? '' : 's'} de ${all.length}`;
  clearDoneBtn.hidden = !all.some((t) => t.done);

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
  const id = Number(li.dataset.id);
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

  const finish = (save) => {
    if (finished) return;
    finished = true;

    if (save) {
      const error = editTask(id, editInput.value);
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

form.addEventListener('submit', (e) => {
  e.preventDefault();
  const error = addTask(input.value);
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
list.addEventListener('click', (e) => {
  const li = e.target.closest('.task');
  if (!li) return;
  const id = Number(li.dataset.id);

  if (e.target.matches('.task__check')) {
    toggleTask(id);
    render();
  } else if (e.target.matches('.task__delete')) {
    deleteTask(id);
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

clearDoneBtn.addEventListener('click', () => {
  clearDone();
  render();
});

render();
