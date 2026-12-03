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
 * @returns {Task[]}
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
 * @param {Task[]} tasks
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

  tasks.push({ id: Date.now(), text: text.trim(), done: false, createdAt: new Date().toISOString() });
  saveTasks(tasks);
  return null;
}
```

Lo que he ganado: `loadTasks` y `saveTasks` las reutilizo en borrar, completar y editar, y la validación está en un sitio solo. El JSDoc además hace que el editor me enseñe los tipos al pasar el ratón, cosa que no sabía que pasaba hasta que lo puse.

El `createdAt` al principio era `Date.now()`, pero al probar Cursor lo cambié a formato ISO para poder mostrar la fecha debajo de cada tarea (está explicado en [flujo-cursor.md](flujo-cursor.md)).

### Otras funciones que refactoricé

| Función | Qué cambié |
|---|---|
| `render` | Ahora usa `createTaskElement` con `textContent` en vez de meter HTML con `innerHTML`, así nadie puede colar código en el texto de una tarea |
| Borrar / completar | Un solo listener en la lista (delegación de eventos) en vez de uno por botón |
| `validateTaskText` | También comprueba tareas repetidas, ignorando mayúsculas y tildes |
| `addTask` / `editTask` | Devuelven el error en vez de mostrarlo, así la misma validación sirve para las dos |

## Servidores MCP

MCP (Model Context Protocol) es una forma estándar de conectar la IA con herramientas de fuera: tu sistema de archivos, GitHub, una base de datos... En vez de copiar y pegar código en el chat, la IA puede leer los archivos o consultar el repo directamente.

### Configuración del servidor de archivos

Elegí el servidor de **sistema de archivos** porque es el más sencillo y no necesita tokens.

1. **Instalar Node.js.** El servidor se arranca con `npx`, que viene con Node. Al probar `node -v` en la terminal me salió que no lo reconocía, así que tuve que instalarlo desde nodejs.org (versión LTS) y reiniciar Cursor.
2. **Crear `.cursor/mcp.json`** en la carpeta del proyecto con esto:

```json
{
  "mcpServers": {
    "filesystem": {
      "command": "npx",
      "args": [
        "-y",
        "@modelcontextprotocol/server-filesystem",
        "C:/Proyectos/Taskflow"
      ]
    }
  }
}
```

La ruta es la carpeta a la que le dejo acceso. Le di solo la del proyecto, no todo el disco. Este archivo está en el `.gitignore`, así que no se sube al repo.

3. **Activarlo.** Aquí me encontré con un cambio: el enunciado dice que se configura en Settings > MCP, pero en la versión nueva (Cursor ahora se llama Grok Build) al entrar en Settings sale un aviso de que los MCP se han movido a **Customize**. Ahí, en la pestaña **MCPs**, me salía `filesystem` como **Disabled**: por seguridad, los servidores nuevos de un proyecto vienen apagados. Lo activé con el interruptor, se quedó un rato en "Connecting..." mientras se descargaba y luego salió en verde con **16 tools enabled**.

### Servidor de GitHub (preparado, sin probar)

También dejé preparada la configuración del servidor oficial de GitHub en [mcp.example.json](mcp.example.json):

```json
"github": {
  "url": "https://api.githubcopilot.com/mcp/",
  "headers": {
    "Authorization": "Bearer PON_AQUI_TU_TOKEN"
  }
}
```

Para usarlo haría falta un token personal de GitHub (Settings > Developer settings > Personal access tokens), mejor con permisos solo de lectura. No lo llegué a activar porque con el de archivos ya podía hacer las pruebas. Lo importante es que **el token nunca se sube al repo**: por eso en el ejemplo pone `PON_AQUI_TU_TOKEN` en vez del token real.

### Consultas que hice con MCP

Todas en modo Agent y diciéndole que no modificara nada, solo leer.

**1. Qué me faltaba por terminar:**

```
Usando el servidor MCP filesystem, lista los archivos de la carpeta docs/ai y dime cuáles todavía tienen la palabra TODO o están casi vacíos. No modifiques ningún archivo, solo léelos.
```

Leyó los 8 archivos y me dijo exactamente qué faltaba: los tiempos en `experimentos.md`, la captura de los MCP en este archivo y la tabla de Copilot en `reflexion.md`. Me sirvió como lista de pendientes.

**2. Comprobar la refactorización:**

```
Usando el servidor MCP filesystem, revisa app.js y dime si hay alguna función que lea o escriba en localStorage sin pasar por loadTasks o saveTasks. No modifiques nada, solo léelo.
```

Me confirmó que solo `loadTasks` y `saveTasks` tocan `localStorage`, y que todas las demás (`addTask`, `toggleTask`, `deleteTask`, `editTask`, `clearDone`, `render`...) pasan por ellas. O sea, que la refactorización estaba bien hecha.

La diferencia con el chat normal es que no tengo que explicarle el proyecto ni pegarle código: lo mira él. Eso sí, hay que tener cuidado con los permisos que le das, sobre todo si le dejas escribir. Por eso le di acceso solo a la carpeta del proyecto y en las consultas le dije que no modificara nada.