'use strict';

/* =========================================================
   1. CONFIGURACIÓN Y REFERENCIAS AL HTML (DOM)
   ========================================================= */
const CLAVE_STORAGE = 'taskflow.tareas';

const formulario      = document.getElementById('form-tarea');
const inputTarea      = document.getElementById('input-tarea');
const selectPrioridad = document.getElementById('select-prioridad');
const lista           = document.getElementById('lista-tareas');
const mensajeVacio    = document.getElementById('mensaje-vacio');
const plantilla       = document.getElementById('plantilla-tarea');
const botonesFiltro   = document.querySelectorAll('.filtro');

const statTotal       = document.getElementById('stat-total');
const statPendientes  = document.getElementById('stat-pendientes');
const statCompletadas = document.getElementById('stat-completadas');
const statProgreso    = document.getElementById('stat-progreso');
const barraProgreso   = document.getElementById('barra-progreso');

/* =========================================================
   2. ESTADO DE LA APLICACIÓN
   ========================================================= */
let tareas = cargarTareas();
let filtroActual = 'todas';

/* =========================================================
   3. ESTRUCTURA DEL OBJETO TAREA
   ========================================================= */
function crearTarea(texto, prioridad) {
  return {
    id: crypto.randomUUID(),
    texto: texto,
    prioridad: prioridad,
    completada: false,
    fechaCreacion: new Date().toISOString()
  };
}

/* =========================================================
   4. PERSISTENCIA CON LOCALSTORAGE
   ========================================================= */
function cargarTareas() {
  try {
    const datos = localStorage.getItem(CLAVE_STORAGE);
    return datos ? JSON.parse(datos) : [];
  } catch (error) {
    console.error('No se pudieron cargar las tareas:', error);
    return [];
  }
}

function guardarTareas() {
  try {
    localStorage.setItem(CLAVE_STORAGE, JSON.stringify(tareas));
  } catch (error) {
    console.error('No se pudieron guardar las tareas:', error);
  }
}

/* =========================================================
   5. FILTROS
   ========================================================= */
function obtenerTareasFiltradas() {
  if (filtroActual === 'pendientes')  return tareas.filter(t => !t.completada);
  if (filtroActual === 'completadas') return tareas.filter(t => t.completada);
  return tareas;
}

/* =========================================================
   6. RENDERIZADO DINÁMICO EN EL DOM
   ========================================================= */
function crearElementoTarea(tarea) {
  const li = plantilla.content.firstElementChild.cloneNode(true);

  li.dataset.id = tarea.id;
  li.dataset.completada = tarea.completada;

  const check = li.querySelector('.tarea-check');
  check.checked = tarea.completada;

  li.querySelector('.tarea-texto').textContent = tarea.texto;

  const etiqueta = li.querySelector('.tarea-prioridad');
  etiqueta.textContent = tarea.prioridad;
  etiqueta.dataset.prioridad = tarea.prioridad;

  return li;
}

function renderizar() {
  lista.innerHTML = '';

  const visibles = obtenerTareasFiltradas();
  visibles.forEach(tarea => lista.appendChild(crearElementoTarea(tarea)));

  if (visibles.length === 0) {
    mensajeVacio.textContent = tareas.length === 0
      ? 'No hay tareas todavía. ¡Añade la primera! 🚀'
      : 'No hay tareas en este filtro.';
    mensajeVacio.hidden = false;
  } else {
    mensajeVacio.hidden = true;
  }

  actualizarEstadisticas();
}

/* =========================================================
   7. ESTADÍSTICAS EN TIEMPO REAL
   ========================================================= */
function actualizarEstadisticas() {
  const total = tareas.length;
  const completadas = tareas.filter(t => t.completada).length;
  const pendientes = total - completadas;
  const progreso = total === 0 ? 0 : Math.round((completadas / total) * 100);

  statTotal.textContent = total;
  statPendientes.textContent = pendientes;
  statCompletadas.textContent = completadas;
  statProgreso.textContent = `${progreso}%`;
  barraProgreso.value = progreso;
}

/* =========================================================
   8. EVENTOS
   ========================================================= */

// Añadir tarea
formulario.addEventListener('submit', (evento) => {
  evento.preventDefault();

  const texto = inputTarea.value.trim();
  if (!texto) {
    inputTarea.focus();
    return;
  }

  tareas.unshift(crearTarea(texto, selectPrioridad.value));
  guardarTareas();
  renderizar();

  formulario.reset();
  inputTarea.focus();
});

// Completar tarea
lista.addEventListener('change', (evento) => {
  if (!evento.target.matches('.tarea-check')) return;

  const id = evento.target.closest('li').dataset.id;
  const tarea = tareas.find(t => t.id === id);
  tarea.completada = evento.target.checked;

  guardarTareas();
  renderizar();
});

// Eliminar tarea
lista.addEventListener('click', (evento) => {
  const boton = evento.target.closest('.tarea-eliminar');
  if (!boton) return;

  const id = boton.closest('li').dataset.id;
  tareas = tareas.filter(t => t.id !== id);

  guardarTareas();
  renderizar();
});

// Cambiar de filtro
botonesFiltro.forEach(boton => {
  boton.addEventListener('click', () => {
    filtroActual = boton.dataset.filtro;
    botonesFiltro.forEach(b => b.setAttribute('aria-pressed', b === boton));
    renderizar();
  });
});

/* =========================================================
   9. INICIO
   ========================================================= */
renderizar();