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

**ChatGPT:**

> TODO: pegar aquí un resumen de lo que respondió ChatGPT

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

**ChatGPT:**

> TODO: ¿encontró los dos fallos? ¿cambió algo más?

Segundo código con fallo:

```js
localStorage.setItem('tareas', tareas);
const guardadas = localStorage.getItem('tareas');
guardadas.forEach(t => pintarTarea(t));
```

Aquí se guarda `"[object Object],[object Object]"` y luego `forEach` no existe en un string. Claude lo vio a la primera y me puso el `JSON.stringify` / `JSON.parse` con un `?? '[]'` por si no hay nada guardado.

> TODO: respuesta de ChatGPT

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

> TODO: pegar el código y si tuvo el mismo fallo

## Conclusiones

| | ChatGPT | Claude |
|---|---|---|
| Explicar conceptos | TODO | Claro, con ejemplos pegados a mi caso |
| Encontrar bugs | TODO | Encontró todos y explicó el orden en que fallan |
| Generar código | TODO | Bien, con un caso raro que tuve que señalar yo |
| Lo que más me gustó | TODO | Que respeta lo que le pides (si dices "no la reescribas", no lo hace) |

Lo que saco de aquí es que las dos sirven para lo básico y que lo importante es cómo pregunto. Cuando doy contexto (que es una app de tareas, cómo son los objetos, qué no quiero) las respuestas mejoran mucho. Y en ningún caso me fío del código sin probarlo antes.
