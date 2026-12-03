# Comparativa: ChatGPT vs Claude

Usé las dos con la cuenta gratuita. La idea era darles exactamente los mismos prompts y ver en qué se diferencian, no hacer un análisis científico. Hice tres tipos de prueba: explicar conceptos, encontrar fallos en código que ya sabía que estaba mal y generar funciones a partir de una descripción.

## Prueba 1: explicar conceptos

**Prompt:**

```
Estoy haciendo una app de tareas en JavaScript sin frameworks. Explícame qué es
la delegación de eventos y por qué me puede servir para la lista de tareas.
Ponme un ejemplo corto.
```

**Claude:** me explicó que en vez de poner un `addEventListener` a cada botón de borrar, pones uno solo en el `<ul>` y miras con `event.target` qué se ha pulsado. Lo bueno que me remarcó es que así funciona también con las tareas que se añaden después, sin tener que volver a enganchar eventos cada vez que repintas la lista. El ejemplo usaba `closest('li')` y un `data-id`, que es justo lo que me hacía falta.

**ChatGPT:** también usó un solo `addEventListener` en el `<ul>` con `event.target`, pero la explicación fue más visual: puso un dibujo de cómo sube el clic desde el botón hasta la lista y una mini demo donde podías borrar tareas y ver que funcionaba. Explicó el código línea a línea (`matches`, `closest`, `remove`), cosa que para entenderlo desde cero me ayudó bastante. El ejemplo era más simple que el de Claude, solo con el botón de eliminar, y al final me sugirió usar `data-action` para añadir editar y completar.

**Segundo concepto que pregunté:** diferencia entre `localStorage` y `sessionStorage`. Los dos lo explicaron bien. Claude añadió que solo guardan strings y que por eso hay que usar `JSON.stringify`, cosa que me vino bien para la prueba 2.

## Prueba 2: detectar errores

Escribí a propósito una función con fallos que ya conocía:

```js
function contarPendientes(tareas) {
  let pendientes = 0;
  for (let i = 0; i <= tareas.length; i++) {
    if (tareas[i].completada = false) {
      pendientes++;
    }
  }
  return pendientes;
}
```

Los fallos que tiene:

1. `i <= tareas.length` se pasa una posición, en la última vuelta `tareas[i]` es `undefined` y peta con un `TypeError`.
2. `completada = false` es una asignación, no una comparación. Además de no contar nada, cambia todas las tareas a no completadas.

**Prompt:**

```
Esta función debería devolver cuántas tareas no están completadas pero no
funciona. ¿Qué está mal? No me la reescribas entera todavía, primero dime
los fallos.
```

**Claude:** encontró los dos. Lo que más me gustó es que se dio cuenta de que el error del `<=` salta antes que el otro, así que si solo arreglas el bucle sigues teniendo el problema de la asignación y la función devuelve 0 sin dar error, que es peor porque no te enteras. Al final me propuso `tareas.filter(t => !t.completada).length`.

**ChatGPT:** también encontró los dos. Lo explicó muy visual, con una tabla de los índices del array donde se ve que la posición 3 no existe y otra con la diferencia entre `=`, `==` y `===`. Puso una demo para marcar tareas y ver el contador, pero tenía un fallo: en el resultado salía el texto `{done.filter(d=>!d).length}` en vez del número. O