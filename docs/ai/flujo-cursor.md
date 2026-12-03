# Flujo de trabajo con Cursor

Cursor es un editor basado en VS Code con la IA metida dentro. Como ya usaba VS Code, al instalarlo me importó la configuración y las extensiones, así que la interfaz me resultó conocida desde el principio. Lo nuevo es el panel de la derecha (chat/agente) y que al escribir te va sugiriendo código.

## Instalación

1. Descargar desde cursor.com e instalar.
2. Al abrirlo te pregunta si quieres importar lo de VS Code. Le dije que sí.
3. Iniciar sesión (usé la cuenta de GitHub).
4. Abrir la carpeta del proyecto TaskFlow.

## Chat contextual (Ctrl + L)

Abre el chat a la derecha. Si tienes código seleccionado lo añade como contexto automáticamente. También puedes escribir `@` y elegir un archivo concreto (`@app.js`) o toda la carpeta para que lo tenga en cuenta.

Lo que probé:

```
@app.js ¿qué pasa en este archivo si localStorage está vacío la primera vez
que se abre la app?
```

Me sirvió para entender mi propio código, que lo hice siguiendo un vídeo y algunas partes no las tenía muy claras.

> TODO: captura del chat respondiendo

## Edición inline (Ctrl + K)

Seleccionas un trozo de código, pulsas Ctrl + K y le dices qué cambiar. Te enseña el cambio en verde y rojo dentro del propio archivo y lo aceptas o lo rechazas.

Ejemplo: seleccioné la función que añade tareas y le pedí:

```
No dejes añadir tareas vacías ni que sean solo espacios. Si pasa, muestra
un mensaje debajo del input en vez de un alert.
```

Para cosas pequeñas es lo más rápido, porque no sales del archivo.

## Composer / Agent (Ctrl + I)

Es para cambios que tocan varios archivos a la vez. En las versiones nuevas de Cursor aparece como modo "Agent" en el mismo panel. Le describes lo que quieres y él decide qué archivos tocar; al final te enseña todos los cambios para revisarlos uno por uno.

Lo usé para añadir el filtro por estado, que necesitaba cambios en tres sitios:

```
Añade a TaskFlow un filtro con tres botones: Todas, Pendientes y Completadas.
- index.html: los botones encima de la lista
- style.css: que el botón activo se vea distinto
- app.js: que al pulsar se repinte la lista filtrada, sin borrar nada de
  localStorage
```

Me tocó los tres archivos bien, pero en el CSS usó colores que no pegaban con el resto, así que los cambié a mano. Aquí aprendí que conviene revisar los cambios archivo por archivo y no darle a "aceptar todo" sin mirar.

## Atajos que más he usado

| Atajo | Para qué |
|---|---|
| `Ctrl + L` | Abrir el chat (con lo seleccionado como contexto) |
| `Ctrl + K` | Editar inline el código seleccionado |
| `Ctrl + I` | Composer / Agent, cambios en varios archivos |
| `Tab` | Aceptar la sugerencia de autocompletado |
| `Esc` | Rechazar la sugerencia |
| `@` (en el chat) | Añadir archivos o carpetas como contexto |
| `Ctrl + Shift + P` | Paleta de comandos (igual que en VS Code) |

En Mac es lo mismo cambiando Ctrl por Cmd.

## Dónde noté que ganaba tiempo

- **Autocompletado con Tab:** al escribir funciones repetitivas (pintar tarea, borrar tarea, marcar completada) adivina lo siguiente bastante bien porque ve el resto del archivo.
- **Entender código:** preguntar en el chat con `@archivo` es más rápido que copiar y pegar en ChatGPT.
- **Cambios en varios archivos:** el filtro me habría costado bastante más a mano, sobre todo el HTML y el CSS.
- **Mensajes de commit:** en el panel de Git hay un botón que te propone el mensaje del commit a partir de los cambios. Lo uso como punto de partida y lo retoco.

Donde no gané tiempo: cuando no sabía bien lo que quería. Si el prompt es vago, el resultado también, y acabas deshaciendo cambios.
