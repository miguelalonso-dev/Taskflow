# Experimentos: con IA y sin IA

## Problema 1: búsqueda de tareas

Quería un buscador que filtre la lista mientras escribes, que no distinga mayúsculas ni tildes (que "cafe" encuentre "Café").

**Sin IA:**

Lo primero que hice fue `tarea.texto.includes(busqueda)`. Funcionaba, pero "compra" no encontraba "Compra" y lo arreglé con `toLowerCase()`. Lo de las tildes no sabía cómo hacerlo; buscando en Google encontré lo de `normalize('NFD')` en Stack Overflow pero no entendía la expresión regular que lo acompañaba.

Tiempo: TODO (más o menos)

**Con IA:**

```
En TaskFlow quiero buscar tareas por texto. Tiene que ignorar mayúsculas
y tildes. Explícame qué hace normalize('NFD') y la regex, porque lo he
visto en Stack Overflow pero no lo entiendo.
```

Me explicó que `NFD` separa la letra de la tilde ("é" pasa a ser "e" + "´") y que la regex `/[̀-ͯ]/g` borra esos símbolos sueltos. Con eso ya lo entendí:

```js
/**
 * Pasa un texto a minúsculas y le quita las tildes para comparar.
 * @param {string} text
 * @returns {string}
 */
function normalizar(texto) {
  return texto.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
}

/**
 * Filtra las tareas cuyo texto contiene la búsqueda.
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

Tiempo: TODO

**Conclusión:** la IA no me ahorró solo tiempo, me ahorró quedarme con un código copiado que no entendía.

## Problema 2: editar una tarea

Que al hacer doble clic sobre una tarea se convierta en un input, y que Enter guarde y Escape cancele.

**Sin IA:** lo intenté con `innerHTML` reemplazando el texto por un `<input>`. Funcionaba la primera vez pero al guardar se duplicaban los eventos, porque cada vez que repintaba volvía a añadir listeners.

**Con IA:** le pasé el código y le expliqué el síntoma. Me dijo que el problema era justo ese y me propuso usar delegación de eventos en la lista (lo de la [comparativa](comparativa.md), prueba 1). Así solo hay un listener y da igual cuántas veces repinte.

```js
lista.addEventListener('dblclick', (e) => {
  const li = e.target.closest('li');
  if (!li) return;
  empezarEdicion(li, Number(li.dataset.id));
});
```

> TODO: pegar la versión final de empezarEdicion de TaskFlow

**Conclusión:** sin IA habría acabado funcionando, pero me habría costado mucho más llegar al motivo del fallo.

## Problema 3: filtros combinados

Filtro por estado (Todas / Pendientes / Completadas) y búsqueda a la vez.

Esto lo hice primero yo solo y luego le pedí a la IA que lo revisara. Mi versión tenía el filtro y la búsqueda en dos funciones que se pisaban: si buscabas algo y cambiabas de filtro, se perdía la búsqueda. La solución fue tener un estado único y una sola función que aplica todo:

```js
const state = { filter: 'all', search: '' };

function visibleTasks() {
  return searchTasks(filterTasks(loadTasks(), state.filter), state.search);
}
```

Y `render()` siempre pinta `visibleTasks()`.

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
- [x] JSDoc en todas las funciones
