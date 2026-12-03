# Prompts

Aquí guardo los prompts que me han funcionado para no tener que inventarlos cada vez. Al principio escribía cosas tipo "arregla esto" y las respuestas eran muy genéricas. Lo que más ha cambiado los resultados ha sido darle un rol, contexto del proyecto y algún ejemplo de lo que espero.

## Lo que he aprendido

- **Rol:** decirle "actúa como..." cambia el nivel de la respuesta. Si le digo que es un profesor me lo explica más despacio, si le digo que es un senior revisando código va más al grano.
- **Contexto:** que es TaskFlow, JavaScript sin frameworks, cómo son los objetos de las tareas.
- **Restricciones:** qué NO quiero (librerías, reescribir todo, cambiar el diseño).
- **Few-shot:** darle uno o dos ejemplos de entrada/salida para que siga el mismo formato.
- **Pedir explicación:** si no entiendo el código que me da, no lo meto.

## Prompts con rol

### Profesor

```
Actúa como un profesor de programación web que explica a alguien que viene
de sistemas y redes y sabe HTML y CSS pero le cuesta JavaScript.
Explícame [concepto] usando ejemplos de TaskFlow. Sin tecnicismos
innecesarios y al final hazme una pregunta para comprobar que lo he entendido.
```

Este me ha venido muy bien para cosas como `async/await` o los métodos de arrays.

### Revisor de código

```
Actúa como un desarrollador senior haciendo code review.
Revisa este código de TaskFlow y dame como máximo 5 comentarios,
ordenados de más a menos importante. Para cada uno: qué pasa, por qué
es un problema y cómo lo arreglarías. No reescribas el archivo entero.
```

### Tester

```
Actúa como tester. Para esta función, dame una lista de casos de prueba
incluyendo casos raros (vacío, null, textos muy largos, caracteres
especiales). Solo la lista, sin código.
```

## Few-shot

### Mensajes de commit

```
Escribe mensajes de commit en español siguiendo este estilo:

Cambios: añadido botón para borrar tareas completadas
Commit: feat: botón para borrar tareas completadas

Cambios: arreglado que se podían añadir tareas vacías
Commit: fix: no permitir tareas vacías

Cambios: [describo lo que he hecho]
Commit:
```

Con dos ejemplos ya pilla el formato y no se inventa cosas raras.

### Validaciones

```
Quiero funciones de validación que devuelvan un mensaje de error o null.
Ejemplo:

function validarTitulo(texto) {
  if (!texto.trim()) return 'El título no puede estar vacío';
  return null;
}

Hazme una igual para validar la fecha límite: puede estar vacía,
pero si tiene valor no puede ser anterior a hoy.
```

### Textos de la interfaz

```
Necesito mensajes cortos y amables para la app. Ejemplos:
- Lista vacía: "No tienes tareas. ¡Añade la primera!"
- Tarea borrada: "Tarea eliminada"

Dame mensajes para:
- Búsqueda sin resultados
- Tarea editada
- Error al guardar
```

## Prompts que no funcionaron

- **"Mejora mi código"**: demasiado abierto. Me cambió nombres de variables al inglés, metió clases y lo dejó irreconocible.
- **"Hazme una app de tareas completa"**: te da algo que funciona pero que no tiene nada que ver con lo que ya tienes, y no aprendes nada.
- **Pegar un error sin el código:** las respuestas son adivinanzas.
