# Plantillas de WhatsApp · Pulso Training

Gestor de plantillas de mensajes para los **asesores comerciales de CETEMIN Training**: guarda los mensajes que se envían una y otra vez (bienvenida, recordatorio de preventa, agradecimiento) con variables como `{nombre}` y `{curso}`, y los convierte en el mensaje final listo para copiar y enviar por WhatsApp.

Forma parte de *Pulso Training* (Proyecto High Potential 2026) y se construye durante el Módulo 4 de Code 201 (EnterTechSchool).

🔗 **Sitio publicado:** [harley-p.github.io/whatsapp-templates](https://harley-p.github.io/whatsapp-templates/)

## Cómo usarlo

1. **Nueva plantilla:** escribe un título, uno o varios hashtags y el mensaje usando `{nombre}` y `{curso}`.
2. **Usar plantilla:** elige la plantilla, escribe el nombre del cliente y el curso, y pulsa **Generar**.
3. Pulsa **📋 Copiar** y pega el mensaje en WhatsApp.

> Por ahora todo vive en memoria: al recargar la página se pierden las plantillas creadas (la persistencia con `localStorage` llega en la clase 15).

## La clase `Template`

Archivo: `js/models/Template.js`. Es el molde de cada plantilla.

| Propiedad | Qué guarda | Ejemplo |
|---|---|---|
| `titulo` | Nombre corto de la plantilla | `"Bienvenida a un curso"` |
| `mensaje` | Texto con variables | `"Hola {nombre}, gracias por tu interés en {curso}…"` |
| `hashtags` | Lista de etiquetas ya normalizadas | `["#bienvenida", "#ventas"]` |
| `fecha` | Momento de creación (`new Date()`), automático | se muestra como `14/12/2026` con `toLocaleDateString("es-PE")` |

Todas las plantillas viven en un **estado central** (`state.plantillas`), la única fuente de verdad. Cada vez que el estado cambia se llama a `render()`, que limpia y redibuja las tarjetas y el selector.

## Métodos de String usados

| Método | Para qué |
|---|---|
| `.trim()` | Quitar espacios sobrantes del título, el mensaje, los hashtags y los datos del generador |
| `.toLowerCase()` | Unificar hashtags: `Ventas`, `VENTAS` y `ventas` quedan iguales |
| `.startsWith("#")` | Agregar el `#` solo si falta |
| `.split(" ")` | Partir `"ventas #PREVENTA"` en varios hashtags, que se muestran como etiquetas separadas |
| `.replaceAll("{nombre}", …)` | Reemplazar **todas** las apariciones de la variable por el valor real; se encadena para `{curso}` |
| `.slice(0, 90)` | Recortar mensajes largos en la tarjeta para que la rejilla quede pareja |
| `.length` | Contar los caracteres del mensaje (dato útil para WhatsApp) y validar campos vacíos |

**Regla clave:** los métodos de String no modifican el texto original; devuelven un texto nuevo que hay que guardar.

## Logros implementados

- **Logro 1:** contador de caracteres en cada tarjeta.
- **Logro 2:** mensajes largos recortados con `.slice()` y `…`.
- **Logro 3:** dos variables, `{nombre}` y `{curso}`, con `.replaceAll()` encadenado.
- **Extras:** varios hashtags por plantilla, sin repetidos; aviso "✅ Copiado"; el texto del usuario se muestra con `textContent` para que nunca se interprete como HTML.

## Tecnologías

- HTML + Tailwind CSS (Play CDN)
- JavaScript: `class`, estado central, patrón `render()`, métodos de String y `Date`
- API del portapapeles (`navigator.clipboard.writeText`)
- GitHub Pages
