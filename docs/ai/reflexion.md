# Reflexión final

## Cursor vs GitHub Copilot

Copilot ya venía incluido en mi VS Code: solo tuve que iniciar sesión con mi cuenta de GitHub. Para compararlo con Cursor le hice las mismas pruebas sobre el mismo proyecto: primero que me explicara `app.js`, y luego un cambio en varios archivos.

**Prueba 1, explicar el código:**

```
Explícame qué hace #file:app.js de forma sencilla. Dime qué funciones tiene y para qué sirve cada una.
```

Cursor me hizo una tabla con 3 funciones y se fijó en detalles como el `textContent`. Copilot me listó las 17 funciones una por una, incluida `formatCreatedAt`, que la había hecho ese mismo día con Cursor. Más completo, aunque menos detallado en cada una.

**Prueba 2, cambio en varios archivos:**

```
Cuando se añada una tarea, muestra durante 2 segundos un mensaje "Tarea añadida" debajo del formulario, en verde. Modifica index.html, app.js y style.css si hace falta. No cambies nada más.
```

Cambió los 3 archivos (22 líneas añadidas) en 26 segundos y pensó en algo que no le pedí: si añades varias tareas seguidas, el contador de 2 segundos vuelve a empezar. Funcionó a la primera, pero lo tuve que probar yo; Cursor, en cambio, abrió la app en su navegador y la probó solo.

| | Cursor | GitHub Copilot |
|---|---|---|
| Instalación | Editor nuevo (aunque importa lo de VS Code). Además acababa de cambiar de nombre a Grok Build | Ya venía en VS Code, solo inicié sesión con GitHub |
| Modelo de IA | Grok 4.7 por defecto | Lo elige solo según tu plan (a mí me puso MAI Code 2 Flash) |
| Chat | Con `@` para añadir archivos | Con `#` para añadir archivos (`#file:app.js`) |
| Modos | Agent, Plan, Debug, Multitask y Ask | Interactive, Plan y Autopilot |
| Solo preguntar sin tocar código | Modo Ask | No hay un modo "solo preguntar"; se controla con los permisos |
| Cambios en varios archivos | Modo Agent: cambió 2 archivos y probó la app solo | Modo agente: cambió 3 archivos, pero la prueba la hice yo |
| Permisos | Botones de Keep / Undo para cada cambio | Manual, Assisted o Allow all, y un "Restore Checkpoint" para volver atrás |
| MCP | Sí, lo configuré con `.cursor/mcp.json` y lo activé en Customize | VS Code también lo admite, pero no lo probé porque ya lo había hecho en Cursor |
| Coste | Plan gratis con un límite de uso al mes | Cada respuesta gastaba unos 0,3 créditos de mi plan |
| Lo que más me gustó | Que el agente probara la app él solo y la diferencia clara entre Ask y Agent | Que va dentro de VS Code, te enseña cada paso que hace y lo completo que fue explicando |

**Con cuál me quedo:** para el día a día me quedo con **Copilot**, porque ya uso VS Code, no tengo que cambiar de editor y explicando el código fue más completo. Pero para cambios más grandes que tocan varios archivos me ha gustado más **Cursor**, sobre todo por lo de probar la app él solo y el modo Ask para preguntar sin miedo a que me cambie nada. Al final hacen casi lo mismo; lo que más cambia es dónde estás cómodo trabajando.

## Beneficios

- **Aprendo más rápido.** Cuando algo no lo entiendo puedo preguntar las veces que haga falta y con ejemplos de mi propio código. En la empresa nos dijeron que si con vídeos y documentación no salía, usáramos la IA para entenderlo, y la verdad es que funciona.
- **Menos tiempo en cosas repetitivas:** JSDoc, mensajes de commit, validaciones parecidas entre sí.
- **Encuentra fallos que yo no veo**, como lo de los eventos duplicados.
- **Me obliga a explicar bien lo que quiero.** Si no sé describirlo, normalmente es que tampoco lo tengo claro yo.

## Riesgos

- **Código que funciona pero no entiendes.** Es el mayor riesgo para alguien que está aprendiendo. Mi regla: si no sé explicar qué hace, no lo meto.
- **Errores que parecen correctos.** Lo de `ordenarPorFecha` en la comparativa: funcionaba en las pruebas normales y fallaba en un caso concreto. Y ChatGPT hasta metió un fallo en su propia demo.
- **Datos privados.** No hay que pegar contraseñas, tokens ni datos de clientes en el chat. Con MCP más todavía, porque la IA lee archivos directamente; por eso le di acceso solo a la carpeta del proyecto, `mcp.json` está en el `.gitignore` y en el ejemplo de GitHub no va el token real.
- **Permisos.** Copilot tiene una opción "Allow all" que hace todo sin preguntar. Es cómodo, pero la IA podría ejecutar comandos o cambiar archivos sin que te des cuenta. Yo lo dejé siempre en modo de preguntar.
- **Dependencia.** Si me acostumbro a pedírselo todo, el día que no la tenga (un examen, una entrevista técnica) voy a tener un problema.
- **Cambios masivos sin revisar.** Con el modo Agent es fácil darle a "Keep All" y meter cosas que no querías. Antes de aceptar el cambio de `createdAt` busqué en el código si se usaba en otro sitio, para no romper nada.
- **Las herramientas cambian muy rápido.** Mientras hacía este trabajo, Cursor cambió de nombre, los atajos ya no eran los del enunciado y los MCP se movieron de sitio. Hay que acostumbrarse a buscar las cosas y no aprenderse los menús de memoria.

## Cómo la voy a seguir usando

Más como un compañero al que preguntar que como alguien que me hace el trabajo. Primero intento las cosas yo, y si me atasco pregunto, pidiendo que me explique el porqué y no solo la solución. Y todo lo que genera lo pruebo antes de hacer commit.

Viniendo de sistemas (SMR y ahora ASIR), la parte de JavaScript es la que más me cuesta, y es justo donde más me ha ayudado. Lo de MCP también me ha resultado interesante desde el lado de sistemas, porque al final es configurar servicios, permisos y accesos, que es lo mío. Lo mismo con Vercel: que cada `git push` publique la web solo (despliegue continuo) es algo que quiero entender mejor.