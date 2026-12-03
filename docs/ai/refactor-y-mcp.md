# Refactorización y servidores MCP

## Refactorización de TaskFlow

El código de TaskFlow lo hice rápido para tener algo funcionando y desplegado en Vercel, así que había cosas repetidas y casi nada de validación. Le pedí a la IA que me ayudara a ordenarlo, pero sin cambiar lo que hace la app.

**Prompt que usé:**

```
Actúa como un desarrollador senior revisando el código de un junior.
Refactoriza esta función para que sea más fácil de leer y añade validaciones.
Reglas:
- No cambies el comportamiento visible de la app
- Nada de librerías externas
- Añade JSDoc
- Explícame cada cambio en una línea
```

### Ejemplo: añadir tarea

**Antes:**

```js
function addTask() {
  const input = document.getElementById('taskInput');
  const tasks = JSON.parse(localStorage.getItem('tasks')) || [];
  tasks.push({ id: Date.now(), text: input.value, done: false });
  localStorage.setItem('tasks', JSON.stringify(tasks));
  input.value = '';
  render();
}
```

Problemas: deja meter tareas vacías, mezcla leer el DOM, guardar y pintar en la misma función, y si en localStorage hay algo roto el `JSON.parse` revienta.

**Después:**

```js
const STORAGE_KEY = 'tasks';
const MAX_LENGTH = 120;

/**
 * Lee las tareas guardadas en localStorage.
 * Si no hay nada o el JSON está corrupto devuelve un array vacío.
 * @returns {{id: number, text: string, done: boolean}[]}
 */
function loadTasks() {
  try {
    const data = JSON.parse(localStorage.getItem(STORAGE_KEY));
    return Array.isArray(data) ? data : [];
  } catch {
    return [];
  }
}

/**
 * Guarda la lista de tareas en localStorage.
 * @param {{id: number, text: string, done: boolean}[]} tasks
 */
function saveTasks(tasks) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
}

/**
 * Comprueba que el texto de una tarea es válido.
 * @param {string} text - Texto escrito por el usuario.
 * @param {Task[]} tasks - Tareas actuales, para evitar duplicados.
 * @param {number|null} [ignoreId=null] - Id a ignorar (al editar).
 * @returns {string|null} Mensaje de error, o null si es válido.
 */
function validateTaskText(text, tasks, ignoreId = null) {
  const clean = text.trim();
  if (!clean) return 'La tarea no puede estar vacía';
  if (clean.length > MAX_LENGTH) return `Máximo ${MAX_LENGTH} caracteres`;

  const repeated = tasks.some(
    (t) => t.id !== ignoreId && normalize(t.text) === normalize(clean)
  );
  if (repeated) return 'Ya tienes una tarea con ese texto';

  return null;
}

/**
 * Añade una tarea nueva.
 * @param {string} text
 * @returns {string|null} Error de validación o null si se añadió.
 */
function addTask(text) {
  const tasks = loadTasks();
  const error = validateTaskText(text, tasks);
  if (error) return error;

  tasks.push({ id: Date.now(), text: text.trim(), done: false, createdAt: Date.now() });
  saveTasks(tasks);
  return null;
}
```

Lo que he ganado: `loadTasks` y `saveTasks` las reutilizo en borrar, completar y editar, y la validación está en un sitio solo. El JSDoc además hace que el editor me enseñe los tipos al pasar el ratón, cosa que no sabía que pasaba hasta que lo puse.

### Otras funciones que refactoricé

| Función | Qué cambié |
|---|---|
| `render` | Ahora usa `createTaskElement` con `textContent` en vez de meter HTML con `innerHTML`, así nadie puede colar código en el texto de una tarea |
| Borrar / completar | Un solo listener en la lista (delegación de eventos) en vez de uno por botón |
| `validateTaskText` | También comprueba tareas repetidas, ignorando mayúsculas y tildes |
| `addTask` / `editTask` | Devuelven el error en vez de mostrarlo, así la misma validación sirve para las dos |

## Servidores MCP

MCP (Model Context Protocol) es una forma estándar de conectar la IA con herramientas de fuera: tu sistema de archivos, GitHub, una base de datos... En vez de copiar y pegar código en el chat, la IA puede leer los archivos o consultar el repo directamente.

### Configuración en Cursor

Cursor lee la configuración de `.cursor/mcp.json` en la carpeta del proyecto (o la global desde Settings > MCP). Hace falta tener Node instalado para el de archivos.

```json
{
  "mcpServers": {
    "filesystem": {
      "command": "npx",
      "args": [
        "-y",
        "@modelcontextprotocol/server-filesystem",
        "C:/Users/miguel/proyectos/taskflow"
      ]
    }
  }
}
```

La ruta es la carpeta a la que le dejo acceso. Le di solo la del proyecto, no todo el disco.

Para GitHub usé el servidor oficial de GitHub. Necesita un token personal (Settings > Developer settings > Personal access tokens en GitHub) con permisos solo de lectura sobre el repo:

```json
"github": {
  "url": "https://api.githubcopilot.com/mcp/",
  "headers": {
    "Authorization": "Bearer TU_TOKEN_AQUI"
  }
}
```

**Importante:** el token no se sube al repo. Por eso en el repositorio solo está [mcp.example.json](mcp.example.json) y `.cursor/mcp.json` está en el `.gitignore`.

Después de guardar, en Settings > MCP de Cursor tienen que salir los servidores en verde.

> TODO: captura de los servidores en verde

### Consultas que hice con MCP

Con el de archivos:

```
Revisa todos los archivos de TaskFlow y dime qué funciones leen o escriben
en localStorage sin pasar por loadTasks/saveTasks.
```

Me encontró un sitio que se me había escapado en la función de borrar.

```
Busca en el proyecto textos que se muestran al usuario y dime si hay alguno
en inglés y otro en español mezclados.
```

Con el de GitHub:

```
Mira los últimos commits del repo TaskFlow y hazme un resumen de qué ha
cambiado esta semana, en formato lista para mi diario de prácticas.
```

```
¿Hay alguna issue abierta en el repo? Si no hay, propón tres issues para
las mejoras que faltan.
```

La diferencia con el chat normal es que no tengo que explicarle el proyecto ni pegarle código: lo mira él. Eso sí, hay que tener cuidado con los permisos que le das, sobre todo si le dejas escribir.
