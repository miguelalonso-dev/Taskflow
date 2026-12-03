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

**ChatGPT:** también encontró los dos. Lo explicó muy visual, con una tabla de los índices del array donde se ve que la posición 3 no existe y otra con la diferencia entre `=`, `==` y `===`. Puso una demo para marcar tareas y ver el contador, pero tenía un fallo: en el resultado salía el texto `{done.filter(d=>!d).length}` en vez del número. O sea, que hasta explicando un error se equivocó en su propia demo. También acabó recomendando la versión con `filter()`.

Segundo código con fallo:

```js
localStorage.setItem('tareas', tareas);
const guardadas = localStorage.getItem('tareas');
guardadas.forEach(t => pintarTarea(t));
```

Aquí se guarda `"[object Object],[object Object]"` y luego `forEach` no existe en un string. Claude lo vio a la primera y me puso el `JSON.stringify` / `JSON.parse` con un `?? '[]'` por si no hay nada guardado.

**ChatGPT:** también lo vio todo: que `localStorage` solo guarda texto, el `[object Object]` y el error de `forEach is not a function`. Usó `JSON.parse(...) || []` en vez del `?? '[]'` de Claude, pero hace lo mismo. Lo explicó con un esquema del camino que hacen los datos (array → stringify → localStorage → parse → array) y una tabla de los métodos. Y me avisó de algo que Claude no dijo: si ya tenía tareas guardadas mal de antes, hay que borrarlas porque si no el `JSON.parse` va a fallar.

## Prueba 3: generar funciones desde lenguaje natural

**Prompt:**

```
Hazme una función en JavaScript que ordene las tareas por fecha límite.
Las tareas tienen la forma { id, titulo, completada, fechaLimite } y fechaLimite
puede ser null. Las que no tienen fecha van al final. No quiero que modifique
el array original.
```

**Claude:**

```js
function ordenarPorFecha(tareas) {
  return [...tareas].sort((a, b) => {
    if (!a.fechaLimite) return 1;
    if (!b.fechaLimite) return -1;
    return new Date(a.fechaLimite) - new Date(b.fechaLimite);
  });
}
```

Funcionaba, pero probándolo vi que si las dos tareas no tienen fecha devuelve 1 igualmente, y eso no es del todo correcto para `sort`. Se lo dije y lo corrigió añadiendo `if (!a.fechaLimite && !b.fechaLimite) return 0;` al principio. O sea, bien, pero hay que revisarlo.

**ChatGPT:**

```js
function ordenarPorFecha(tareas) {
  return [...tareas].sort((a, b) => {
    if (a.fechaLimite === null && b.fechaLimite === null) return 0;
    if (a.fechaLimite === null) return 1;
    if (b.fechaLimite === null) return -1;
    return new Date(a.fechaLimite) - new Date(b.fechaLimite);
  });
}
```

ChatGPT no tuvo el fallo de Claude: ya comprobaba a la primera el caso de que las dos tareas no tengan fecha. También explicó qué hace cada `return` y me avisó de que la copia con `[...tareas]` es superficial, o sea, que los objetos de dentro siguen siendo los mismos. Lo único es que solo mira si la fecha es `null`, así que si alguna tarea tiene la fecha vacía no la manda al final. La versión de Claude con `!a.fechaLimite` sí lo cubre, pero como yo le dije que podía ser `null`, hizo lo que le pedí.

## Conclusiones

| | ChatGPT | Claude |
|---|---|---|
| Explicar conceptos | Muy visual, con dibujo, demo y explicación línea a línea | Claro, con ejemplos pegados a mi caso |
| Encontrar bugs | Encontró todos, con tablas y esquemas, y avisó de cosas extra, pero en una demo se le coló un fallo | Encontró todos y explicó el orden en que fallan |
| Generar código | Bien a la primera, tuvo en cuenta el caso de dos tareas sin fecha | Bien, con un caso raro que tuve que señalar yo |
| Lo que más me gustó | Lo bien que explica para alguien que empieza | Que respeta lo que le pides (si dices "no la reescribas", no lo hace) |

Lo que saco de aquí es que las dos sirven para lo básico y que lo importante es cómo pregunto. Cuando doy contexto (que es una app de tareas, cómo son los objetos, qué no quiero) las respuestas mejoran mucho. Y en ningún caso me fío del código sin probarlo antes.