# Flujo de trabajo con Cursor

## Instalación

Lo descargué de cursor.com e inicié sesión con mi correo de clase. Usé el plan gratuito; cuando me ofreció el Premium le di a "Skip for now".

Al instalarlo me encontré con que Cursor acababa de cambiar de nombre a **Grok Build** (el 30 de noviembre de 2026). El programa es el mismo, con el mismo logo, así que en este documento lo sigo llamando Cursor como en el enunciado.

Al principio me hizo unas preguntas (a qué me dedico, para qué lo voy a usar) y me ofreció conectar GitHub. Le di acceso solo al repositorio de TaskFlow, no a todos, porque no hacía falta más. También me ofreció instalar la versión de terminal y la app del móvil, pero no las necesitaba.

## La interfaz

Lo primero que se abre es una ventana de agentes. Para trabajar con el código hay que pulsar **IDE** arriba a la derecha, y ahí ya se parece mucho a VS Code:

- **Izquierda:** los archivos del proyecto.
- **Centro:** el editor de código.
- **Derecha:** el chat con la IA.

El modelo que viene por defecto es **Grok 4.7**.

El chat tiene varios modos:

| Modo | Para qué sirve |
|---|---|
| Agent | Hace cambios en el código él solo |
| Plan | Propone un plan antes de tocar nada |
| Debug | Busca y arregla errores |
| Multitask | Lanza varias tareas a la vez |
| Ask | Solo responde, no toca el código |

## Prueba 1: chat contextual

Puse el chat en modo **Ask** y le pregunté:

```
Explícame qué hace @app.js de forma sencilla. Dime qué funciones tiene y para qué sirve cada una.
```

Con la `@` le pasas un archivo del proyecto para que lo lea. Me respondió con una tabla de mis funciones (`createTaskElement`, `render`, `startEditing`) y se fijó en detalles de mi código, como que uso `textContent` en vez de `innerHTML` para que no se pueda meter HTML. Se nota que lee tu código y no responde en general.

## Prueba 2: edición sobre el código

Mi idea era pedirle JSDoc a una función, pero al abrir `app.js` vi que todas las funciones ya lo tenían de antes. Así que le pedí otro cambio pequeño en `addTask`:

```
Añade al objeto de la tarea nueva una propiedad createdAt con la fecha actual en formato ISO. Actualiza también el JSDoc si hace falta. No cambies nada más.
```

Aquí me pasó algo curioso: el enunciado dice que la edición inline es con **Ctrl + K**, pero en esta versión al seleccionar código y pulsar Ctrl + K lo que hizo fue mandar la selección al chat de la derecha. El atajo para añadir al chat es **Ctrl + L**, que me sale al seleccionar código.

Como el chat estaba en modo Ask, no cambió nada y me dijo que lo pasara a Agent si quería que lo aplicara. Al cambiar a Agent y decirle "Aplícalo", hizo dos cambios:

- En el JSDoc del tipo `Task`, `createdAt` pasó de `{number}` a `{string}`.
- En `addTask`, `Date.now()` pasó a `new Date().toISOString()`.

Los cambios salen marcados **dentro del propio código** en rojo (lo que quita) y verde (lo que pone), con botones para aceptar o deshacer cada uno. Antes de aceptar busqué `createdAt` en el archivo para ver si se usaba en otro sitio y se rompía algo, pero solo estaba en esos dos sitios. Lo acepté y probé la app: seguía funcionando bien.

## Prueba 3: cambios en varios archivos (Composer / Agent)

En esta versión no aparece "Composer" con ese nombre; lo que hace lo mismo es el chat en modo **Agent**. Le pedí:

```
Quiero que debajo del texto de cada tarea se muestre su fecha de creación (createdAt) en formato corto, por ejemplo "3 dic 2026". Modifica @app.js para mostrarla y @style.css para que se vea pequeña y en gris. Ojo: las tareas antiguas pueden tener createdAt como número o no tenerlo; en ese caso no muestres fecha. No cambies nada más.
```

Cambió **2 archivos a la vez** (`app.js` y `style.css`) y además hizo algo que no esperaba: abrió la app en un navegador dentro de Cursor y la probó él solo con tareas de prueba, unas con fecha y otras antiguas sin fecha, para comprobar que funcionaba en los dos casos.

Al final te deja aceptar todo junto con **Keep All** o deshacerlo con **Undo All**. Lo acepté, abrí la app en Chrome y la tarea nueva ya salía con la fecha debajo, y las antiguas sin ella.

## Atajos de teclado

| Atajo | Qué hace |
|---|---|
| `Ctrl + L` | Añadir el código seleccionado al chat |
| `Ctrl + Shift + L` | Nuevo agente (chat nuevo) |
| `Ctrl + Shift + Y` | Aceptar un cambio (Keep) |
| `Ctrl + N` | Deshacer un cambio (Undo) |
| `Ctrl + Alt + E` | Maximizar el chat |
| `Ctrl + P` | Buscar archivos |
| `Ctrl + J` | Abrir la terminal |
| `Ctrl + Alt + A` | Añadir repositorio |
| `@archivo` | Pasarle un archivo como contexto al chat |

## Mejoras de productividad

- **Entender código:** con el modo Ask y `@app.js` entiendes un archivo en un minuto, sin leerlo entero.
- **Cambios en varios archivos:** lo de la fecha me habría llevado bastante más tiempo a mano, porque había que tocar el JS y el CSS y pensar en las tareas antiguas.
- **Pruebas automáticas:** que el agente abra la app y la pruebe solo me ahorró hacer yo las pruebas de casos raros.

## Conclusión

Lo que más me ha servido es la diferencia entre **Ask** y **Agent**: en Ask puedo preguntar sin miedo a que me cambie nada, y cuando lo tengo claro paso a Agent para que lo haga. Lo importante es revisar siempre lo que cambia antes de aceptar, porque la IA no sabe si ese código se usa en otro sitio.

También me he dado cuenta de que estas herramientas cambian muy rápido: en pocos días cambió el nombre del programa y algunos atajos ya no son los del enunciado.