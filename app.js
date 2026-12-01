'use strict';

/* =========================================================
   1. CONFIGURACIÓN Y REFERENCIAS AL HTML (DOM)
   ========================================================= */
const CLAVE_STORAGE = 'taskflow.tareas';
const ORDEN_PRIORIDAD = { alta: 0, media: 1, baja: 2 };

const formulario         = document.getElementById('form-tarea');
const inputTarea         = document.getElementById('input-tarea');
const selectPrioridad    = document.getElementById('select-prioridad');
const lista              = document.getElementById('lista-tareas');
const mensajeVacio       = document.getElementById('mensaje-vacio');
const anuncio            = document.getElementById('anuncio');
const plantilla          = document.getElementById('plantilla-tarea');
const botonesFiltro      = document.querySelectorAll('.filtro');

const statTotal          = document.getElementById('stat-total');
const statPendientes     = document.getElementById('stat-pendientes');
const statCompletadas    = document.getElementById('stat-completadas');
const statProgreso       = document.getElementById('stat-progreso');
const barraProgreso      = document.getElementById('barra-progreso');
const contenedorProgreso = document.getElementById('contenedor-progreso');

/* =========================================================
   2. ESTADO DE LA APLICACIÓN
   ========================================================= */
let tareas = cargarTareas();
let filtroActual = 'todas';
let idNueva = null; // id de la tarea recién creada (para animarla)

/* =========================================================
   3. ESTRUCTURA DEL OBJETO TAREA
   ========================================================= */
function crearTarea(texto, prioridad) {
  return {
    id: crypto.randomUUID(),
    texto: texto,
    prioridad: prioridad,          // 'alta' | 'media' | 'baja'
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
   5. FILTROS Y ORDEN POR PRIORIDAD
   ========================================================= */
function obtenerTareasFiltradas() {
  let resultado = tareas;
  if (filtroActual === 'pendientes')  resultado = tareas.filter(t => !t.completada);
  if (filtroActual === 'completadas') resultado = tareas.filter(t => t.completada);

  return [...resultado].sort((a, b) => {
    if (a.completada !== b.completada) return a.completada ? 1 : -1;
    if (a.prioridad !== b.prioridad) return ORDEN_PRIORIDAD[a.prioridad] - ORDEN_PRIORIDAD[b.prioridad];
    return b.fechaCreacion.localeCompare(a.fechaCreacion);
  });
}

/* =========================================================
   6. RENDERIZADO DINÁMICO EN EL DOM
   ========================================================= */
function crearElementoTarea(tarea) {
  const li = plantilla.content.firstElementChild.cloneNode(true);

  li.dataset.id = tarea.id;
  li.dataset.completada = tarea.completada;
  li.dataset.nueva = tarea.id === idNueva;

  const check = li.querySelector('.tarea-check');
  check.checked = tarea.completada;
  check.setAttribute('aria-label',
    `Marcar "${tarea.texto}" como ${tarea.completada ? 'pendiente' : 'completada'}`);

  li.querySelector('.tarea-texto').textContent = tarea.texto;

  const etiqueta = li.querySelector('.tarea-prioridad');
  etiqueta.textContent = tarea.prioridad;
  etiqueta.dataset.prioridad = tarea.prioridad;

  li.querySelector('.tarea-eliminar').setAttribute('aria-label', `Eliminar tarea "${tarea.texto}"`);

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
  idNueva = null;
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

  barraProgreso.style.width = `${progreso}%`;
  contenedorProgreso.setAttribute('aria-valuenow', progreso);
}

/* =========================================================
   8. ACCESIBILIDAD: avisos para lectores de pantalla
   ========================================================= */
function anunciar(mensaje) {
  anuncio.textContent = '';
  setTimeout(() => { anuncio.textContent = mensaje; }, 50);
}

/* =========================================================
   9. EVENTOS
   ========================================================= */

// Añadir tarea
formulario.addEventListener('submit', (evento) => {
  evento.preventDefault();

  const texto = inputTarea.value.trim();
  if (!texto) {
    inputTarea.focus();
    return;
  }

  const nueva = crearTarea(texto, selectPrioridad.value);
  tareas.push(nueva);
  idNueva = nueva.id;

  guardarTareas();
  renderizar();
  anunciar(`Tarea "${texto}" añadida`);

  formulario.reset();
  inputTarea.focus();
});

// Escape vacía el campo de texto
inputTarea.addEventListener('keydown', (evento) => {
  if (evento.key === 'Escape') inputTarea.value = '';
});

// Completar / descompletar tarea
lista.addEventListener('change', (evento) => {
  if (!evento.target.matches('.tarea-check')) return;

  const id = evento.target.closest('li').dataset.id;
  const tarea = tareas.find(t => t.id === id);
  tarea.completada = evento.target.checked;

  guardarTareas();
  renderizar();
  anunciar(`Tarea "${tarea.texto}" marcada como ${tarea.completada ? 'completada' : 'pendiente'}`);

  const mismaCasilla = lista.querySelector(`li[data-id="${id}"] .tarea-check`);
  (mismaCasilla || inputTarea).focus();
});

// Eliminar tarea
lista.addEventListener('click', (evento) => {
  const boton = evento.target.closest('.tarea-eliminar');
  if (!boton) return;

  const li = boton.closest('li');
  const posicion = [...lista.children].indexOf(li);
  const tarea = tareas.find(t => t.id === li.dataset.id);

  tareas = tareas.filter(t => t.id !== tarea.id);
  guardarTareas();
  renderizar();
  anunciar(`Tarea "${tarea.texto}" eliminada`);

  const casillas = lista.querySelectorAll('.tarea-check');
  if (casillas.length > 0) {
    casillas[Math.min(posicion, casillas.length - 1)].focus();
  } else {
    inputTarea.focus();
  }
});

// Cambiar de filtro
botonesFiltro.forEach(boton => {
  boton.addEventListener('click', () => {
    filtroActual = boton.dataset.filtro;
    botonesFiltro.forEach(b => b.setAttribute('aria-pressed', b === boton));
    renderizar();
    anunciar(`Mostrando ${lista.children.length} tareas (${boton.textContent})`);
  });
});

/* =========================================================
   10. INICIO
   ========================================================= */
renderizar();