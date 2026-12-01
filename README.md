# ✅ TaskFlow

Aplicación web de gestión de tareas que permite crear, completar, eliminar y filtrar tareas, con persistencia en el navegador, estadísticas en tiempo real y diseño responsive.

## 🚀 Demo
👉 **https://taskflow-mu-vert.vercel.app**

## ✨ Funcionalidades
- Crear, completar y eliminar tareas
- Sistema de prioridades (alta, media, baja) con ordenación automática
- Filtros: todas, pendientes y completadas
- Estadísticas en tiempo real con barra de progreso
- Persistencia de datos con LocalStorage
- Diseño responsive (móvil y escritorio)
- Animaciones suaves (respetando `prefers-reduced-motion`)
- Accesible por teclado y compatible con lectores de pantalla

## 🛠️ Tecnologías
| Tecnología | Uso |
|---|---|
| HTML5 semántico | Estructura (`header`, `main`, `section`, `aside`, `footer`, `template`) |
| Tailwind CSS v4 | Estilos con clases utilitarias y variables de tema (`@theme`) |
| JavaScript (ES6+) | Lógica, renderizado dinámico y eventos |
| LocalStorage | Guardado de las tareas en el navegador |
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