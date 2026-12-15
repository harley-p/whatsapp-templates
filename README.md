# Plantillas de WhatsApp · Pulso Training

Gestor de plantillas de mensajes para los **asesores comerciales de CETEMIN Training**: guarda los mensajes que se envían una y otra vez (bienvenida, recordatorio de preventa, agradecimiento) con variables como `{nombre}` y `{curso}`, y los convierte en el mensaje final listo para copiar y enviar por WhatsApp.

Forma parte de *Pulso Training* (Proyecto High Potential 2026) y se construye durante el Módulo 4 de Code 201 (EnterTechSchool).

🔗 **Sitio publicado:** [harley-p.github.io/whatsapp-templates](https://harley-p.github.io/whatsapp-templates/)

## Cómo usarlo

1. **Nueva plantilla:** escribe un título, uno o varios hashtags y el mensaje usando las variables `{nombre}`, `{curso}`, `{precio}`, `{preventa}` y `{horas}`.
2. **Editar / Eliminar:** cada tarjeta tiene ✏️ **Editar** (carga la plantilla en el formulario) y 🗑️ **Eliminar** (pide confirmación en una ventana propia).
3. **Filtrar:** escribe en el buscador (ej. `vent`) o haz clic en un hashtag del **Resumen** para ver solo esas plantillas. La **✕** limpia el filtro.
4. **Ordenar:** elige **Más recientes**, **Más antiguas** o **Título (A–Z)**.
5. **Usar plantilla:** elige la plantilla, escribe el nombre del cliente, elige el curso de las sugerencias del catálogo y pulsa **Generar**.
6. Pulsa **📋 Copiar** y pega el mensaje en WhatsApp, o escribe el celular del cliente y pulsa **📲 Enviar por WhatsApp**: se abre el chat con el mensaje ya escrito.

> Las plantillas, el filtro y el orden **se guardan solos** en este navegador: sobreviven al recargar o cerrar la pestaña. **Vaciar todo** borra todo (pide confirmación).

## Cómo abrirlo en tu computadora

La app usa **módulos ESM**, y los navegadores no cargan módulos desde un archivo abierto con doble clic (`file://`). Hay que servirla por HTTP:

```powershell
cd C:\dev\harley-p\whatsapp-templates
python -m http.server 5500
```

y abrir `http://localhost:5500`. También sirve la extensión **Live Server** de VS Code. En GitHub Pages funciona sin hacer nada.

## Arquitectura modular (ESM · Lab 16)

El código está repartido en archivos con **una responsabilidad cada uno**. Se comunican con `export` / `import`, sin variables globales. `index.html` carga **un solo** script:

```html
<script type="module" src="js/app.js"></script>
```

```
js/
├── app.js               ← arranque: carga el estado guardado y hace el primer render()
├── state.js             ← estado central, CRUD inmutable, métodos de texto, datos derivados, orden
├── storage.js           ← localStorage + JSON (guardar / cargar, con try/catch)
├── ui.js                ← todo lo que toca el DOM: render(), modal, formulario, listeners
├── whatsapp.js          ← HU propia 1: limpiar y validar el celular, armar el enlace wa.me
├── catalogo.js          ← HU propia 2: cursos de CETEMIN Training y variables {precio}, {preventa}, {horas}
└── models/Template.js   ← la clase Template
```

| Archivo | Exporta | Toca el DOM | Toca localStorage |
|---|---|---|---|
| `models/Template.js` | `Template` | No | No |
| `state.js` | `state`, `agregarPlantilla`, `quitarPlantilla`, `editarPlantilla`, `vaciarPlantillas`, `normalizarHashtag(s)`, `generarMensajeFinal`, `contarPorHashtag`, `plantillasVisibles` | No | No |
| `storage.js` | `CLAVE`, `CLAVE_FILTRO`, `CLAVE_ORDEN`, `guardar`, `cargar`, `cargarFiltro`, `cargarOrden`, `contarVisita` | No | **Sí** |
| `ui.js` | `render`, `mostrarVisitas` | **Sí** | No (llama a `guardar()`) |
| `whatsapp.js` | `limpiarCelular`, `esCelularValido`, `crearEnlaceWhatsApp` | No | No |
| `catalogo.js` | `CURSOS`, `buscarCurso`, `formatearSoles`, `aplicarDatosCurso`, `variablesPendientes` | No | No |
| `app.js` | nada: solo importa y arranca | No | No |

Quién importa a quién:

```
app.js ──► state.js   ──► models/Template.js
       ──► storage.js ──► state.js
       ──► ui.js      ──► state.js + storage.js + whatsapp.js + catalogo.js
```

**Lo que se gana:**

- **Ya no importa el orden de los `<script>`:** los `import` arman el rompecabezas solos.
- **Cada archivo tiene su propio ámbito:** no hay choques de variables globales. En la consola, `state` ya no existe: solo lo ven los módulos que lo importan.
- **Lo que no se exporta queda privado:** `ordenar()` vive en `state.js`; los listeners, el modal y `eliminarPlantilla()` viven en `ui.js`.
- **Separación de responsabilidades:** `guardar()` solo persiste y devuelve `true`/`false`; el mensaje "Guardado ✓" lo pinta `render()` en `ui.js`.

Ejemplo: agregar el orden (HU4) solo tocó `state.js` (la lógica) y `ui.js` (el selector), sin enredar el resto.

## Historias de usuario propias

### HU propia 1 · Enviar por WhatsApp

> **Como** asesor comercial de CETEMIN Training, **quiero** enviar el mensaje generado directo al WhatsApp del cliente **para** no tener que copiar, buscar el chat y pegar cada vez.

**Criterios de aceptación:**

- Dado un celular válido (9 dígitos que empiezan con 9), cuando pulso **📲 Enviar por WhatsApp**, se abre `wa.me` en una pestaña nueva con el mensaje ya escrito.
- El número se acepta con espacios, guiones o el `+51` delante: `938 381 902`, `938-381-902` y `+51 938381902` funcionan igual.
- Si el celular está vacío o no es válido, no se abre nada y aparece un aviso claro junto al botón.
- El mensaje enviado siempre usa los datos actuales del formulario, aunque no se haya pulsado **Generar**.

**Cómo funciona:** el código vive en un módulo nuevo, `js/whatsapp.js`, con funciones puras:

```js
export function crearEnlaceWhatsApp(celular, mensaje) {
  return `https://wa.me/51${celular}?text=${encodeURIComponent(mensaje)}`;
}
```

`encodeURIComponent` convierte espacios, tildes, `¿` y comas en un formato seguro para un enlace (por ejemplo, `interés` → `inter%C3%A9s`). El celular **no se guarda** en `localStorage`: es un dato personal del cliente y solo se usa en ese momento.

### HU propia 2 · Cursos del catálogo con precio

> **Como** asesor comercial de CETEMIN Training, **quiero** elegir el curso del catálogo y que el mensaje incluya su precio, su precio de preventa y sus horas **para** no equivocarme al escribir los montos y responder más rápido.

**Criterios de aceptación:**

- Al escribir en el campo **Curso** se sugieren los 4 cursos reales del catálogo.
- Al elegir un curso, debajo se muestra su tipo, sus horas, su precio y su precio de preventa.
- Las variables `{precio}`, `{preventa}` y `{horas}` se reemplazan con los datos del curso (`S/ 1,250`, `S/ 1,100`, `36 horas`), y `{curso}` usa el nombre oficial.
- Si el curso no está en el catálogo y quedó alguna variable sin reemplazar, se muestra un aviso y **no se permite enviar** por WhatsApp.

| Curso | Horas | Precio | Preventa |
|---|---|---|---|
| Fundamentos de QA/QC en minería | 48 | S/ 950 | S/ 870 |
| Eficiencia y seguridad en procesos de voladura | 24 | S/ 530 | S/ 470 |
| Train the Trainer | 36 | S/ 1,250 | S/ 1,100 |
| Programa de actualización en cierre de minas y rehabilitación minera | 36 | S/ 4,000 | S/ 3,000 |

**Cómo funciona:** los datos viven en `js/catalogo.js` (los mismos del Catálogo de cursos del Módulo 3). El campo Curso usa un `<datalist>` que `ui.js` llena con `CURSOS.forEach`. Al generar:

```js
const datosCurso = buscarCurso(campoCurso.value);        // .find → el curso o undefined
const curso = datosCurso?.nombre ?? campoCurso.value.trim();
const mensajeFinal = aplicarDatosCurso(generarMensajeFinal(plantilla, nombre, curso), datosCurso);
```

`variablesPendientes()` busca con una expresión regular (`/\{\w+\}/g`) lo que quedó entre llaves, para avisar antes de enviar un mensaje con `{precio}` sin completar.

## La clase `Template`

Archivo: `js/models/Template.js`. Es el molde de cada plantilla.

| Propiedad | Qué guarda | Ejemplo |
|---|---|---|
| `id` | Identificador único (`Date.now()` + azar), lo usan editar y eliminar | `"mj7x2k9fa1b2"` |
| `titulo` | Nombre corto de la plantilla | `"Bienvenida a un curso"` |
| `mensaje` | Texto con variables | `"Hola {nombre}, gracias por tu interés en {curso}…"` |
| `hashtags` | Lista de etiquetas ya normalizadas | `["#bienvenida", "#ventas"]` |
| `fecha` | Momento de creación (`new Date()`), automático | se muestra como `14/12/2026` con `toLocaleDateString("es-PE")` |

Todas las plantillas viven en un **estado central** (`state = { plantillas, editandoId, filtro, orden }`, en `js/state.js`), la única fuente de verdad. Cada vez que el estado cambia se llama a `render()`, que limpia y redibuja las tarjetas y el selector.

## Delegación de eventos (Lab 14)

Las tarjetas se borran y se vuelven a crear en cada `render()`. Si cada botón tuviera su propio listener, habría que volver a engancharlos después de cada render. En su lugar hay **un solo listener en la lista** (`#listaPlantillas`), que nunca se borra:

```js
lista.addEventListener("click", function (e) {
  const id = e.target.dataset.id;                                          // data-id del botón pulsado
  if (e.target.classList.contains("btn-eliminar")) eliminarPlantilla(id);   // pide confirmación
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
| Crear | `[...state.plantillas, new Template(...)]` | spread crea un array nuevo con la plantilla al final |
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

El filtro y el orden funcionan igual: `plantillasVisibles()` devuelve una **vista** derivada, sin modificar el estado. Primero **filtra** (`.filter` + `.some`) y luego **ordena**:

```js
function ordenar(plantillas) {
  const copia = [...plantillas];   // .sort() MUTA el array: se copia antes
  return state.orden === "antiguas"
    ? copia.sort((a, b) => new Date(a.fecha) - new Date(b.fecha))   // más antiguas primero
    : copia.sort((a, b) => new Date(b.fecha) - new Date(a.fecha));  // más recientes primero
}
```

El comparador `(a, b)` devuelve un número: negativo → `a` va antes; positivo → `b` va antes. El orden por título usa `a.titulo.localeCompare(b.titulo, "es")`, que respeta tildes y no distingue mayúsculas.

## Confirmaciones y estados vacíos (Lab 16)

**Modal propio y reutilizable.** En vez del `confirm()` del navegador hay una ventana hecha con HTML y Tailwind. `pedirConfirmacion(mensaje, accion)` guarda **qué hacer** en `accionPendiente` (una función) y muestra el modal quitando la clase `hidden`. **Cancelar** solo lo cierra; **Eliminar** ejecuta la acción guardada. El mismo modal sirve para borrar una plantilla o vaciarlas todas.

- Se pide confirmación solo en acciones **irreversibles** (eliminar, vaciar), no al agregar ni editar.
- Se cierra con **Cancelar**, con clic en el fondo oscuro o con **Escape**. El foco empieza en **Cancelar**, la opción segura.

**Dos estados vacíos distintos:**

| Situación | Cómo se detecta | Mensaje |
|---|---|---|
| No hay nada creado | `state.plantillas.length === 0` | 📭 "Aún no tienes plantillas. ¡Crea la primera!" |
| Hay plantillas, pero el filtro no encuentra | `visibles.length === 0` | 🔍 "No se encontraron plantillas con \"xyz\"." + cómo salir |

## Persistencia con JSON y localStorage (Lab 15)

Toda la persistencia vive en `js/storage.js` (en el Lab 15 se llamaba `persistence.js`).

### Cómo se guarda

`localStorage` solo guarda **texto**, así que el array de plantillas se convierte con `JSON.stringify`. `guardar()` se llama al final de `render()`: como todo cambio (agregar, editar, eliminar, filtrar) termina en `render()`, el guardado ocurre solo, sin botón.

```js
function guardar() {
  state.plantillas.length === 0
    ? localStorage.removeItem(CLAVE)                                   // nada que guardar: borra la clave
    : localStorage.setItem(CLAVE, JSON.stringify(state.plantillas));  // objeto → texto
  localStorage.setItem(CLAVE_FILTRO, state.filtro ?? "");            // el filtro ya es texto
  localStorage.setItem(CLAVE_ORDEN, state.orden);
}
```

- Si no quedan plantillas se usa `removeItem`: así **Vaciar todo** deja el almacenamiento realmente limpio, no con `[]`.
- El filtro va en una segunda clave y **sin** `JSON.stringify`, porque ya es texto.
- `setItem` va dentro de `try/catch` por si el almacenamiento está lleno o bloqueado. `guardar()` devuelve `true`/`false` y `render()` muestra "Guardado ✓", "Vacío" o el aviso de error.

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
| `whatsapp-templates-orden` | El orden elegido (Lab 16) |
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

- **Lab 13 · Logro 1:** contador de caracteres en cada tarjeta.
- **Lab 13 · Logro 2:** mensajes largos recortados con `.slice()` y `…`.
- **Lab 13 · Logro 3:** dos variables, `{nombre}` y `{curso}`, con `.replaceAll()` encadenado.
- **Lab 15:** botón **Ver JSON**, contador persistente de aperturas, fecha `editadaEl`.
- **Lab 16:** cerrar el modal con clic fuera (y con Escape), orden alfabético con `localeCompare`, botón **✕** para limpiar el filtro.
- **Extras:** varios hashtags por plantilla, sin repetidos; aviso "✅ Copiado"; el texto del usuario se muestra con `textContent` para que nunca se interprete como HTML.

## Tecnologías

- HTML + Tailwind CSS (Play CDN)
- JavaScript con **módulos ESM** (`import` / `export`): `class`, estado central, patrón `render()`, CRUD inmutable, `.sort()` con comparador, métodos de String y `Date`
- `localStorage` + `JSON.stringify` / `JSON.parse`
- API del portapapeles (`navigator.clipboard.writeText`)
- GitHub Pages
