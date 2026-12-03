# Reflexión final

## Cursor vs GitHub Copilot

Copilot lo instalé como extensión en VS Code e inicié sesión con GitHub. Lo usé sobre el mismo proyecto para comparar con lo que ya había hecho en Cursor.

| | Cursor | GitHub Copilot |
|---|---|---|
| Instalación | Editor nuevo (aunque importa lo de VS Code) | Extensión dentro de VS Code |
| Autocompletado | Muy bueno, a veces sugiere varias líneas o cambios en otra parte del archivo | Muy bueno también, más centrado en la línea que estás escribiendo |
| Chat | Integrado, con `@` para añadir archivos | Copilot Chat, también con contexto del proyecto |
| Cambios en varios archivos | Composer / Agent, muy cómodo | Tiene modo agente, TODO: probarlo y anotar |
| MCP | Sí, se configura en un JSON | TODO: ¿lo probé? |
| Precio | Tiene plan gratis limitado | Gratis para estudiantes con GitHub Education |
| Lo que más me gustó | TODO | TODO |

> TODO: mi opinión de con cuál me quedo y por qué

## Beneficios

- **Aprendo más rápido.** Cuando algo no lo entiendo puedo preguntar las veces que haga falta y con ejemplos de mi propio código. En la empresa nos dijeron que si con vídeos y documentación no salía, usáramos la IA para entenderlo, y la verdad es que funciona.
- **Menos tiempo en cosas repetitivas:** JSDoc, mensajes de commit, validaciones parecidas entre sí.
- **Encuentra fallos que yo no veo**, como lo de los eventos duplicados.
- **Me obliga a explicar bien lo que quiero.** Si no sé describirlo, normalmente es que tampoco lo tengo claro yo.

## Riesgos

- **Código que funciona pero no entiendes.** Es el mayor riesgo para alguien que está aprendiendo. Mi regla: si no sé explicar qué hace, no lo meto.
- **Errores que parecen correctos.** Lo de `ordenarPorFecha` en la comparativa: funcionaba en las pruebas normales y fallaba en un caso concreto.
- **Datos privados.** No hay que pegar contraseñas, tokens ni datos de clientes en el chat. Con MCP más todavía, porque la IA lee archivos directamente; por eso le di acceso solo a la carpeta del proyecto y el token de GitHub fuera del repo.
- **Dependencia.** Si me acostumbro a pedírselo todo, el día que no la tenga (un examen, una entrevista técnica) voy a tener un problema.
- **Cambios masivos sin revisar.** Con Composer es fácil darle a aceptar todo y meter cosas que no querías.

## Cómo la voy a seguir usando

Más como un compañero al que preguntar que como alguien que me hace el trabajo. Primero intento las cosas yo, y si me atasco pregunto, pidiendo que me explique el porqué y no solo la solución. Y todo lo que genera lo pruebo antes de hacer commit.

Viniendo de sistemas (SMR y ahora ASIR), la parte de JavaScript es la que más me cuesta, y es justo donde más me ha ayudado. Lo de MCP también me ha resultado interesante desde el lado de sistemas, porque al final es configurar servicios, permisos y accesos, que es lo mío.
