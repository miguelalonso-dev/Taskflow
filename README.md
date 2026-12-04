# ✅ TaskFlow

Aplicación web de gestión de tareas que permite crear, completar, eliminar y filtrar tareas, con persistencia en el navegador, estadísticas en tiempo real y diseño responsive.

## 🚀 Demo
👉 **https://taskflow-mu-vert.vercel.app**

## ✨ Funcionalidades
- Crear, completar y eliminar tareas
- Sistema de prioridades (alta, media, baja) con ordenación automática
- Filtros: todas, pendientes y completadas
- Estadísticas en tiempo real con barra de progreso
- Persistencia de datos en una API REST propia (Node.js + Express)
- Diseño responsive (móvil y escritorio)
- Animaciones suaves (respetando `prefers-reduced-motion`)
- Accesible por teclado y compatible con lectores de pantalla

## 🛠️ Tecnologías
| Tecnología | Uso |
|---|---|
| HTML5 semántico | Estructura (`header`, `main`, `section`, `aside`, `footer`, `template`) |
| Tailwind CSS v4 | Estilos con clases utilitarias y variables de tema (`@theme`) |
| JavaScript (ES6+) | Lógica, renderizado dinámico y eventos |
| Node.js + Express | API REST del backend (carpeta server/) |
| Git + GitHub | Control de versiones con flujo de ramas y pull requests |
| Vercel | Despliegue automático desde la rama `main` |

## 📁 Estructura
```
Taskflow/
├── index.html   # Estructura y estilos (Tailwind)
├── app.js       # Lógica de la aplicación
└── README.md    # Documentación
```

## 🧩 Modelo de datos
Cada tarea es un objeto con esta forma:
```js
{
  id: "uuid-único",
  texto: "Descripción de la tarea",
  prioridad: "alta" | "media" | "baja",
  completada: false,
  fechaCreacion: "2026-12-01T18:00:00.000Z"
}
```

## ♿ Accesibilidad
- Etiquetas `label` asociadas a cada campo
- Atributos `aria-label`, `aria-pressed` y `role="progressbar"`
- Avisos para lectores de pantalla (`role="status"`)
- Navegación completa con teclado y enlace "Saltar al formulario"
- Estados de foco visibles (`focus-visible`)

## 🌿 Flujo de trabajo con Git
Cada fase se desarrolló en una rama `feature/*` y se integró en `main` mediante pull request:
`feature/estructura-inicial` → `feature/estructura-html` → `feature/estilos-css` → `feature/tailwind` → `feature/logica-js` → `feature/accesibilidad-extras`

## 📦 Instalación local
```bash
git clone https://github.com/miguelalonso-dev/Taskflow.git
cd Taskflow
```
Abre `index.html` en el navegador (o con la extensión Live Server de VS Code).

## 🔮 Mejoras futuras
- Usar Tailwind con su CLI (compilado) en lugar de la versión para navegador
- Editar tareas existentes
- Arrastrar y soltar para reordenar (drag and drop)
- Fechas límite y recordatorios

## 👤 Autor
**Miguel Ángel Alonso Mingorance** · Bootcamp Corner Estudios
---

## Backend con Node.js y Express

TaskFlow ya no guarda las tareas en LocalStorage: el frontend se las pide a una **API REST** hecha con Node.js y Express (carpeta `server/`).

### Cómo arrancarlo

```bash
cd server
npm install
# crear el archivo server/.env con esta línea:  PORT=3000
npm run dev
```

Después se abre `index.html` en el navegador. Si el servidor está apagado, la app muestra un mensaje de error con un botón **Reintentar**.

> Las tareas se guardan en un array en memoria, así que se pierden al reiniciar el servidor (todavía no hay base de datos).

### Arquitectura de carpetas

```
Taskflow/
├── index.html, style.css, app.js        ← frontend (interfaz y estado)
├── src/api/client.js                    ← capa de red del frontend (fetch)
├── docs/                                ← documentación y colección de Thunder Client
└── server/
    ├── .env                             ← configuración (NO se sube a Git)
    ├── package.json
    └── src/
        ├── index.js                     ← arranque, middlewares globales y manejo de errores
        ├── config/env.js                ← carga y valida las variables de entorno
        ├── routes/task.routes.js        ← capa de enrutamiento
        ├── controllers/task.controller.js ← capa de controladores (validación + HTTP)
        ├── services/task.service.js     ← capa de servicios (lógica de negocio)
        └── middlewares/logger.middleware.js ← middleware de auditoría
```

### Arquitectura por capas

Aplico **separación de responsabilidades (SoC)**. Cada petición recorre las capas siempre en el mismo sentido: `router → controller → service`.

| Capa | Qué hace | ¿Conoce Express? |
|---|---|---|
| **Routes** | Une un verbo HTTP y una URL con su controlador. No toma decisiones. | Sí |
| **Controllers** | Saca los datos de `req.params` y `req.body`, los **valida** (frontera de red) y convierte el resultado en una respuesta HTTP con el código correcto. | Sí |
| **Services** | Lógica de negocio pura y "persistencia" (array en memoria). Si no encuentra una tarea lanza `new Error('NOT_FOUND')`. | **No**, por eso se puede testear sin servidor |

### Middlewares

En Express cada petición pasa por una **cadena de responsabilidad**: cada middleware recibe `(req, res, next)` y, o bien responde, o bien cede el control al siguiente con `next()`. El orden en `server/src/index.js` es:

1. **`cors()`** (seguridad): añade las cabeceras CORS (`Access-Control-Allow-Origin`) para que el navegador deje que una página de otro origen (`index.html`) llame a la API.
2. **`express.json()`** (parseo): lee el cuerpo de la petición y, si es `application/json`, lo convierte en un objeto en `req.body`. Si el JSON está mal escrito genera un error de tipo `entity.parse.failed`.
3. **`logger`** (auditoría, hecho por mí): guarda `performance.now()` al entrar y se suscribe al evento `finish` de la respuesta para imprimir método, URL, código de estado y duración. Llama a `next()` enseguida para no bloquear la petición.
   ```
   [POST] /api/v1/tasks - Estado: 201 (1.52ms)
   ```
4. **Rutas**: `/api/v1/health` y `/api/v1/tasks`.
5. **404 de ruta**: si ninguna ruta ha respondido, devuelve `{ "error": "Ruta no encontrada" }`.
6. **Manejo global de errores**: tiene **4 parámetros** `(err, req, res, next)`, que es como Express lo reconoce, y va siempre el último. Los errores que se lanzan en un controlador o servicio llegan aquí:
   - `NOT_FOUND` → **404** `Tarea no encontrada`
   - JSON mal formado → **400**
   - cualquier otro → se registra con `console.error(err)` y se responde **500** `Error interno del servidor`, **sin enseñar detalles técnicos** al cliente.

### Configuración (12-Factor App)

Nada de configuración "hardcodeada": el puerto se lee de `server/.env` con **dotenv**. `src/config/env.js` comprueba que `PORT` existe y, si no, lanza `Error('El puerto no está definido')`, de modo que el servidor se niega a arrancar. El `.env` está en `.gitignore`.

### Endpoints

URL base: `http://localhost:3000/api/v1/tasks`

| Método | Ruta | Body | Éxito | Errores |
|---|---|---|---|---|
| GET | `/` | — | **200** lista de tareas | — |
| POST | `/` | `{ "titulo", "prioridad"? }` | **201** tarea creada | 400 |
| PATCH | `/:id` | `{ "titulo"?, "completada"? }` | **200** tarea actualizada | 400, 404 |
| DELETE | `/:id` | — | **204** sin cuerpo | 404 |

Reglas de validación:
- `titulo`: texto de 3 a 120 caracteres (obligatorio al crear).
- `prioridad`: `alta`, `media` o `baja` (por defecto `media`).
- `completada`: `true` o `false`.

Una tarea tiene esta forma:

```json
{
  "id": "e989ac5d-7892-4a46-b438-8067dfc062d7",
  "titulo": "Comprar pan",
  "prioridad": "media",
  "completada": false,
  "creadaEn": "2026-12-04T14:49:20.505Z"
}
```

Todos los errores tienen el mismo formato: `{ "error": "mensaje" }`.

### Ejemplos de uso

Desde PowerShell:

```powershell
# Listar
Invoke-RestMethod http://localhost:3000/api/v1/tasks

# Crear
Invoke-RestMethod -Method Post -Uri http://localhost:3000/api/v1/tasks `
  -ContentType 'application/json' -Body '{"titulo":"Comprar pan","prioridad":"alta"}'

# Marcar como completada
Invoke-RestMethod -Method Patch -Uri http://localhost:3000/api/v1/tasks/<id> `
  -ContentType 'application/json' -Body '{"completada":true}'

# Borrar
Invoke-RestMethod -Method Delete -Uri http://localhost:3000/api/v1/tasks/<id>
```

Desde JavaScript (así lo hace `src/api/client.js`):

```js
const res = await fetch('http://localhost:3000/api/v1/tasks', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ titulo: 'Comprar pan' }),
});
const tarea = await res.json(); // 201 Created
```

### Frontend: capa de red y estados de la interfaz

- **`src/api/client.js`** es el único archivo que usa `fetch`. Centraliza los errores (servidor apagado, 4xx, 5xx) y traduce los nombres del servidor (`titulo`, `completada`, `creadaEn`) a los de la interfaz (`text`, `done`, `createdAt`).
- **`app.js`** ya no usa LocalStorage. Guarda el estado de red en `state.status` y pinta tres situaciones:
  - **Cargando**: "Cargando tareas…" mientras la petición viaja (y el botón "Añadir" se bloquea al enviar).
  - **Éxito**: la lista de tareas.
  - **Error**: el mensaje del servidor en rojo (por ejemplo, un 400) o "No se puede conectar con el servidor" con un botón **Reintentar**.

### Pruebas de integración

La colección de **Thunder Client** está en `docs/thunder-collection.json` (se puede importar en Thunder Client o en Postman). Incluye casos correctos y errores forzados:

| Petición | Resultado esperado |
|---|---|
| Listar tareas | 200 |
| Crear tarea OK | 201 |
| Crear sin título | 400 |
| Prioridad inválida | 400 |
| Completar tarea | 200 |
| Borrar inexistente | 404 |
| Borrar tarea | 204 |
