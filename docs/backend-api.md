# Herramientas del ecosistema de APIs: Axios, Postman, Sentry y Swagger

Al construir el backend de TaskFlow aparecen cuatro herramientas muy usadas en el mundo profesional. Cada una resuelve un problema distinto del ciclo de vida de una API:

| Herramienta | Problema que resuelve | Dónde se usa |
|---|---|---|
| **Axios** | Hacer peticiones HTTP cómodamente | En el código (frontend o Node) |
| **Postman** | Probar y documentar APIs a mano | Aplicación aparte |
| **Sentry** | Enterarse de los errores en producción | Servicio de monitorización |
| **Swagger / OpenAPI** | Describir y documentar el contrato de la API | Documentación |

---

## Axios

**Qué es:** una librería de JavaScript para hacer peticiones HTTP. Funciona igual en el navegador y en Node.js y se basa en promesas (`async/await`).

**Por qué se usa en lugar de `fetch`:**
- Convierte el JSON automáticamente (con `fetch` hay que hacer `JSON.stringify` al enviar y `res.json()` al recibir).
- **Lanza un error con los códigos 4xx y 5xx.** `fetch` solo falla si no hay red; un 400 o un 500 los da por "buenos" y hay que comprobar `res.ok` a mano.
- **Interceptores:** funciones que se ejecutan antes de cada petición o después de cada respuesta (por ejemplo, para añadir un token de sesión a todas las peticiones o para gestionar los errores en un solo sitio).
- Permite crear una "instancia" con la URL base y un tiempo máximo de espera (timeout).

```js
import axios from 'axios';

const api = axios.create({ baseURL: 'http://localhost:3000/api/v1', timeout: 5000 });

const { data } = await api.post('/tasks', { titulo: 'Comprar pan' }); // data ya es un objeto
```

**En TaskFlow:** he usado `fetch` porque es nativo y no añade dependencias, pero la función `request()` de `src/api/client.js` hace a mano lo que Axios hace solo: convertir el JSON y lanzar un error cuando el servidor responde 4xx o 5xx.

---

## Postman

**Qué es:** una aplicación para **probar APIs sin escribir código de frontend**. Eliges el método (GET, POST…), escribes la URL, el body y las cabeceras, y ves la respuesta con su código de estado, sus cabeceras y su tiempo.

**Por qué se usa:**
- **Colecciones:** se guardan las peticiones organizadas y se comparten con el equipo.
- **Entornos (environments):** variables como `{{baseUrl}}` para cambiar entre desarrollo y producción sin tocar cada petición.
- **Tests automáticos:** pequeños scripts que comprueban, por ejemplo, que la respuesta es un 201.
- Sirve también para documentar la API y para crear servidores falsos (mocks) mientras el backend no está terminado.

**En TaskFlow:** he usado **Thunder Client**, que hace lo mismo pero dentro del editor. La colección está en `docs/thunder-collection.json` y Thunder Client también puede exportarla en formato Postman.

---

## Sentry

**Qué es:** un servicio de **monitorización de errores** (y de rendimiento) para aplicaciones en producción.

**Por qué se usa:** en mi servidor, un error 500 se registra con `console.error(err)`, pero eso solo lo ve quien esté mirando la terminal. En producción nadie la está mirando. Sentry:
- Captura automáticamente las excepciones del frontend y del backend.
- Guarda la **traza completa** (archivo y línea), el navegador o sistema, la URL y lo que hizo el usuario antes del fallo.
- **Agrupa** los errores repetidos y **avisa** (por email, Slack…) cuando aparece uno nuevo.
- Indica en qué versión (release) apareció cada error.

**Cómo encajaría en TaskFlow:** se instala su SDK para Node, se configura con una clave (DSN) guardada en el `.env` (nunca en el código) y se conecta al middleware global de errores, para que todo lo que hoy acaba en el `console.error` llegue también a Sentry. Al cliente se le seguiría respondiendo el mismo 500 genérico.

---

## Swagger / OpenAPI

**Qué es:**
- **OpenAPI** es un **estándar** para describir una API REST en un archivo YAML o JSON: qué endpoints hay, qué parámetros y body reciben, qué devuelven y con qué códigos.
- **Swagger** es el conjunto de **herramientas** que trabajan con ese estándar. La más conocida es **Swagger UI**, que convierte el archivo en una página web interactiva donde se pueden probar los endpoints desde el navegador.

**Por qué se usa:**
- Es el **contrato** de la API escrito de forma formal: frontend y backend saben exactamente qué esperar.
- La documentación no se queda desactualizada en un Word: vive junto al código.
- A partir del archivo se pueden **generar clientes** automáticamente en muchos lenguajes.

Ejemplo de cómo se describiría uno de mis endpoints:

```yaml
openapi: 3.0.0
info:
  title: TaskFlow API
  version: 1.0.0
paths:
  /api/v1/tasks:
    post:
      summary: Crear una tarea
      requestBody:
        content:
          application/json:
            schema:
              type: object
              required: [titulo]
              properties:
                titulo: { type: string, minLength: 3, maxLength: 120 }
                prioridad: { type: string, enum: [alta, media, baja] }
      responses:
        '201': { description: Tarea creada }
        '400': { description: Datos no válidos }
```

**Cómo encajaría en TaskFlow:** con el paquete `swagger-ui-express` se podría servir esta documentación en una ruta como `/api-docs` del propio servidor.

---

## Resumen

- **Axios** → para *llamar* a la API desde el código.
- **Postman** → para *probar* la API a mano y compartir las pruebas.
- **Sentry** → para *vigilar* la API cuando ya está en producción.
- **Swagger / OpenAPI** → para *documentar* el contrato de la API.
