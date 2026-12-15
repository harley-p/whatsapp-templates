# Plantillas de WhatsApp · Pulso Training

Gestor de plantillas de mensajes para los **asesores comerciales de CETEMIN Training**: guarda los mensajes que se envían una y otra vez (bienvenida, recordatorio de preventa, agradecimiento) con variables como `{nombre}` y `{curso}`, y los convierte en el mensaje final listo para copiar y enviar por WhatsApp.

Forma parte de *Pulso Training* (Proyecto High Potential 2026) y se construye durante el Módulo 4 de Code 201 (EnterTechSchool).

🔗 **Sitio publicado:** [harley-p.github.io/whatsapp-templates](https://harley-p.github.io/whatsapp-templates/)

## Cómo usarlo

1. **Nueva plantilla:** escribe un título, uno o varios hashtags y el mensaje usando `{nombre}` y `{curso}`.
2. **Editar / Eliminar:** cada tarjeta tiene ✏️ **Editar** (carga la plantilla en el formulario) y 🗑️ **Eliminar** (pide confirmación).
3. **Filtrar:** escribe en el buscador (ej. `vent`) o haz clic en un hashtag del **Resumen** para ver solo esas plantillas.
4. **Usar plantilla:** elige la plantilla, escribe el nombre del cliente y el curso, y pulsa **Generar**.
5. Pulsa **📋 Copiar** y pega el mensaje en WhatsApp.

> Las plantillas y el filtro **se guardan solos** en este navegador: sobreviven al recargar o cerrar la pestaña. **Vaciar todo** borra todo (pide confirmación).

## La clase `Template`

Archivo: `js/models/Template.js`. Es el molde de cada plantilla.

| Propiedad | Qué guarda | Ejemplo |
|---|---|---|
| `id` | Identificador único (`Date.now()` + azar), lo usan editar y eliminar | `"mj7x2k9fa1b2"` |
| `titulo` | Nombre corto de la plantilla | `"Bienvenida a un curso"` |
| `mensaje` | Texto con variables | `"Hola {nombre}, gracias por tu interés en {curso}…"` |
| `hashtags` | Lista de etiquetas ya normalizadas | `["#bienvenida", "#ventas"]` |
| `fecha` | Momento de creación (`new Date()`), automático | se muestra como `14/12/2026` con `toLocaleDateString("es-PE")` |

Todas las plantillas viven en un **estado central** (`state = { plantillas, editandoId, filtro }`), la única fuente de verdad. Cada vez que el estado cambia se llama a `render()`, que limpia y redibuja las tarjetas y el selector.

## Delegación de eventos (Lab 14)

Las tarjetas se borran y se vuelven a crear en cada `render()`. Si cada botón tuviera su propio listener, habría que volver a engancharlos después de cada render. En su lugar hay **un solo listener en la lista** (`#listaPlantillas`), que nunca se borra:

```js
lista.addEventListener("click", function (e) {
  const id = e.target.dataset.id;                                          // data-id del botón pulsado
  if (e.target.classList.contains("btn-eliminar")) { eliminarPlantilla(id); render(); }
  if (e.target.classList.contains("btn-editar"))   cargarEnFormulario(id);
});
```

1. Cada botón lleva su `data-id` con el id de la plantilla (por eso `Template` ahora tiene `id`).
2. El clic "sube" hasta la `<ul>`; `e.target` dice en qué botón fue.
3. `classList.contains` decide la acción y `dataset.id` dice a qué plantilla aplicarla.

El mismo patrón se usa en el panel de Resumen: un listener atiende los clics en todos los hashtags.

## CRUD inmutable

| Operación | Cómo | Por qué |
|---|---|---|
| Crear | `new Template(...)` + `push` | — |
| Eliminar | `state.plantillas.filter(p => p.id !== id)` | `.filter` crea un array nuevo **sin** esa plantilla |
| Editar | `state.plantillas.map(p => p.id === id ? { ...p, ...cambios } : p)` | `.map` + spread crea un array nuevo con la plantilla actualizada **en su lugar** |

Al editar, `state.editandoId` guarda qué plantilla se edita: el mismo formulario sirve para crear (`editandoId = null`) o actualizar, y nunca aparece una copia nueva.

## Datos derivados: `contarPorHashtag`

El total y el conteo por hashtag **no se guardan**: se calculan del estado en cada `render()` (con `renderStats()`), así nunca quedan desactualizados.

```js
function contarPorHashtag(plantillas) {
  return plantillas.reduce((conteo, p) => {
    p.hashtags.forEach(tag => { conteo[tag] = (conteo[tag] ?? 0) + 1; });
    return conteo;
  }, {});
}
// → { "#ventas": 2, "#soporte": 1, ... }
```

- Es una **función pura**: recibe las plantillas y devuelve un objeto nuevo, sin tocar nada más.
- `?? 0` resuelve la primera vez que aparece un hashtag (todavía es `undefined`).
- Como una plantilla puede tener varios hashtags, cada uno suma por separado.
- El total cuenta el **estado real**, no las plantillas filtradas: filtrar no cambia el total.

El filtro funciona igual: `plantillasVisibles(state.plantillas, state.filtro)` devuelve una **vista** derivada con `.filter` y `.some`, sin modificar el estado.

## Persistencia con JSON y localStorage (Lab 15)

Toda la persistencia vive en `js/persistence.js`, que se carga **antes** de `app.js`.

### Cómo se guarda

`localStorage` solo guarda **texto**, así que el array de plantillas se convierte con `JSON.stringify`. `guardar()` se llama al final de `render()`: como todo cambio (agregar, editar, eliminar, filtrar) termina en `render()`, el guardado ocurre solo, sin botón.

```js
function guardar() {
  state.plantillas.length === 0
    ? localStorage.removeItem(CLAVE)                                   // nada que guardar: borra la clave
    : localStorage.setItem(CLAVE, JSON.stringify(state.plantillas));  // objeto → texto
  localStorage.setItem(CLAVE_FILTRO, state.filtro ?? "");            // el filtro ya es texto
}
```

- Si no quedan plantillas se usa `removeItem`: así **Vaciar todo** deja el almacenamiento realmente limpio, no con `[]`.
- El filtro va en una segunda clave y **sin** `JSON.stringify`, porque ya es texto.
- `setItem` va dentro de `try/catch` por si el almacenamiento está lleno o bloqueado; el indicador `#estado` muestra "Guardado ✓", "Vacío" o el aviso de error.

### Cómo se carga

Al abrir la app: `state.plantillas = cargar()`, `state.filtro = cargarFiltro()` (que también se escribe en el buscador) y un `render()`.

```js
function cargar() {
  const guardado = localStorage.getItem(CLAVE);   // texto, o null la primera vez
  if (!guardado) return [];
  try {
    return JSON.parse(guardado);                   // texto → objeto
  } catch (error) {
    console.warn("Datos corruptos, empiezo de cero:", error);
    return [];
  }
}
```

### ¿Por qué `try/catch` al parsear?

`JSON.parse` **lanza un error** si el texto no es JSON válido. El usuario no toca el código, pero lo guardado sí puede dañarse: una edición manual en DevTools, otra pestaña o una versión anterior de la app. Sin `try/catch`, un solo dato dañado dejaría la pantalla en blanco **cada vez** que se abre la app. Con `try/catch`, la app avisa en la consola, arranca vacía y sigue usable.

Además, `cargar()` revisa que lo leído sea una **lista** de plantillas con título y mensaje: un JSON válido pero con otra forma (por ejemplo `123`) también se descarta.

### Cuidado con las fechas

JSON no guarda objetos `Date`: los convierte en texto (`"2026-12-14T…Z"`). Al mostrar, la fecha se "rehidrata" con `new Date(plantilla.fecha).toLocaleDateString("es-PE")`.

### Claves usadas

| Clave | Contenido |
|---|---|
| `whatsapp-templates` | Las plantillas, en JSON |
| `whatsapp-templates-filtro` | El texto del buscador |
| `whatsapp-templates-visitas` | Cuántas veces se abrió la app (Logro 2) |

Las plantillas de ejemplo solo se crean en la **primera** visita; si luego vacías todo, no vuelven a aparecer.

**Logros:** 1) botón **Ver JSON**, que muestra `JSON.stringify(state.plantillas, null, 2)` en la consola · 2) contador persistente de aperturas · 3) `editadaEl`, la fecha de la última edición, visible en la tarjeta y guardada.

## Métodos de String usados

| Método | Para qué |
|---|---|
| `.trim()` | Quitar espacios sobrantes del título, el mensaje, los hashtags y los datos del generador |
| `.toLowerCase()` | Unificar hashtags: `Ventas`, `VENTAS` y `ventas` quedan iguales |
| `.startsWith("#")` | Agregar el `#` solo si falta |
| `.split(" ")` | Partir `"ventas #PREVENTA"` en varios hashtags, que se muestran como etiquetas separadas |
| `.replaceAll("{nombre}", …)` | Reemplazar **todas** las apariciones de la variable por el valor real; se encadena para `{curso}` |
| `.slice(0, 90)` | Recortar mensajes largos en la tarjeta para que la rejilla quede pareja |
| `.join(" ")` | Volver a juntar los hashtags en un texto al cargar una plantilla para editar (la inversa de `split`) |
| `.includes()` | Filtrar: `"#ventas".includes("vent")` |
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
- `localStorage` + `JSON.stringify` / `JSON.parse`
- API del portapapeles (`navigator.clipboard.writeText`)
- GitHub Pages
