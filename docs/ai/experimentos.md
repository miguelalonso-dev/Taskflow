# Experimentos: con IA y sin IA

## Problema 1: búsqueda de tareas

Quería un buscador que filtre la lista mientras escribes, que no distinga mayúsculas ni tildes (que "cafe" encuentre "Café").

**Sin IA:**

Lo primero que hice fue `tarea.texto.includes(busqueda)`. Funcionaba, pero "compra" no encontraba "Compra" y lo arreglé con `toLowerCase()`. Lo de las tildes no sabía cómo hacerlo; buscando en Google encontré lo de `normalize('NFD')` en Stack Overflow pero no entendía la expresión regular que lo acompañaba, y no me gustaba pegar algo que no entendía.

**Con IA:**

```
En TaskFlow quiero buscar tareas por texto. Tiene que ignorar mayúsculas
y tildes. Explícame qué hace normalize('NFD') y la regex, porque lo he
visto en Stack Overflow pero no lo entiendo.
```

Me explicó que `NFD` separa la letra de la tilde ("é" pasa a ser "e" + "´") y que la regex borra esos símbolos sueltos (son los caracteres Unicode del `\u0300` al `\u036f`, que son las tildes y acentos "sueltos"). Con eso ya lo entendí y lo dejé así en `app.js`:

```js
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
```

Además, `normalize` la aproveché también en `validateTaskText` para que no se puedan crear dos tareas iguales aunque una tenga tildes o mayúsculas y la otra no.

**Conclusión:** sin IA me quedé atascado en la parte de las tildes. Con IA tardé mucho menos, pero lo importante es que no me ahorró solo tiempo: me ahorró quedarme con un código copiado que no entendía.

## Problema 2: editar una tarea

Que al hacer doble clic sobre una tarea se convierta en un input, y que Enter guarde y Escape cancele.

**Sin IA:** lo intenté con `innerHTML` reemplazando el texto por un `<input>`. Funcionaba la primera vez pero al guardar se duplicaban los eventos, porque cada vez que repintaba volvía a añadir listeners.

**Con IA:** le pasé el código y le expliqué el síntoma. Me dijo que el problema era justo ese y me propuso usar delegación de eventos en la lista (lo de la [comparativa](comparativa.md), prueba 1). Así solo hay un listener y da igual cuántas veces repinte:

```js
list.addEventListener('dblclick', (e) => {
  const li = e.target.closest('.task');
  if (li && e.target.matches('.task__text')) startEditing(li);
});
```

Y esta es la versión final de `startEditing`:

```js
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
```

Cosas que no se me habrían ocurrido solo:

- La variable `finished`: al pulsar Enter se guarda y se repinta, y al repintar el input pierde el foco y salta el `blur`, que intentaba guardar otra vez. Con `finished` solo se guarda una vez.
- Si el texto no es válido (vacío, repetido...) no sale del modo edición: enseña el error y te deja corregirlo.
- `replaceWith` en vez de `innerHTML`, así no se pierde nada del resto del `<li>`.

**Conclusión:** sin IA habría acabado funcionando, pero me habría costado mucho más llegar al motivo del fallo.

## Problema 3: filtros combinados

Filtro por estado (Todas / Pendientes / Completadas) y búsqueda a la vez.

Esto lo hice primero yo solo y luego le pedí a la IA que lo revisara. Mi versión tenía el filtro y la búsqueda en dos funciones que se pisaban: si buscabas algo y cambiabas de filtro, se perdía la búsqueda. La solución fue tener un estado único y una sola función que aplica todo:

```js
const state = { filter: 'all', search: '' };

function filterTasks(tasks, filter) {
  if (filter === 'pending') return tasks.filter((t) => !t.done);
  if (filter === 'done') return tasks.filter((t) => t.done);
  return tasks;
}

function visibleTasks() {
  return searchTasks(filterTasks(loadTasks(), state.filter), state.search);
}
```

Y `render()` siempre pinta `visibleTasks()`. Los botones de filtro y el buscador solo cambian `state` y llaman a `render()`.

## Resumen

| Problema | Sin IA | Con IA | Qué me aportó |
|---|---|---|---|
| Búsqueda sin tildes | Funcionaba a medias | Funciona y lo entiendo | Explicación de algo que no entendía |
| Editar tarea | Eventos duplicados | Arreglado | Encontrar la causa del fallo |
| Filtros combinados | Se pisaban | Estado único | Revisión de mi propio código |

## Funciones nuevas en TaskFlow

- [x] Filtro por estado (Todas / Pendientes / Completadas)
- [x] Búsqueda en tiempo real sin mayúsculas ni tildes
- [x] Edición con doble clic (Enter guarda, Escape cancela)
- [x] Validaciones al añadir y editar (vacías, más de 120 caracteres, repetidas)
- [x] Contador de pendientes y botón para borrar las completadas
- [x] Fecha de creación debajo de cada tarea (hecha con Cursor en modo Agent)
- [x] JSDoc en todas las funciones