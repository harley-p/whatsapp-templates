// =========================================================
// Pulso Training · Plantillas de WhatsApp para asesores
// Lab 15 (Code 201): JSON y localStorage
//
// C13: crear y ver.  C14: editar, eliminar, estadísticas y filtro.
// C15: las plantillas y el filtro se GUARDAN en el navegador (ver js/persistence.js).
// "El estado en memoria se olvida; el estado persistido recuerda."
// =========================================================


// ---------------------------------------------------------
// Estado central: la única fuente de verdad
// ---------------------------------------------------------
const state = {
  plantillas: [],
  editandoId: null,   // HU2 · id de la plantilla que se está editando (null = creando una nueva)
  filtro: ""          // HU4 · texto del buscador
};

function agregarPlantilla(titulo, mensaje, hashtags) {
  const nueva = new Template(titulo, mensaje, hashtags);
  state.plantillas.push(nueva);
}


// ---------------------------------------------------------
// CRUD inmutable: crear una versión NUEVA del array, sin tocar la original
// ---------------------------------------------------------

// HU1 · Eliminar con .filter: un array nuevo SIN esa plantilla
function eliminarPlantilla(id) {
  state.plantillas = state.plantillas.filter(p => p.id !== id);
  if (state.editandoId === id) salirDeEdicion();   // si estabas editando la que borraste
}

// HU2 · Editar con .map + spread: un array nuevo con la plantilla actualizada EN SU LUGAR
function editarPlantilla(id, cambios) {
  state.plantillas = state.plantillas.map(p =>
    // { ...p } copia; ...cambios pisa título, mensaje y hashtags
    // Logro 3 · editadaEl: fecha de la última edición (también se persiste)
    p.id === id ? { ...p, ...cambios, editadaEl: new Date() } : p
  );
}


// ---------------------------------------------------------
// Métodos de String (C13): limpiar y normalizar
// ---------------------------------------------------------
function normalizarHashtag(texto) {
  const limpio = texto.trim().toLowerCase();
  return limpio.startsWith("#") ? limpio : "#" + limpio;
}

function normalizarHashtags(texto) {
  return texto
    .split(" ")
    .filter(parte => parte.trim() !== "")
    .map(normalizarHashtag)
    .filter((tag, i, lista) => lista.indexOf(tag) === i);
}

function generarMensajeFinal(plantilla, valorNombre, valorCurso) {
  return plantilla.mensaje
    .replaceAll("{nombre}", valorNombre)
    .replaceAll("{curso}", valorCurso);
}


// ---------------------------------------------------------
// HU3 · Datos derivados: NO se guardan, se CALCULAN del estado en cada render()
// Son funciones puras: reciben datos y devuelven un resultado, sin tocar nada más
// ---------------------------------------------------------

// { "#ventas": 2, "#soporte": 1 } — cada plantilla puede tener varios hashtags
function contarPorHashtag(plantillas) {
  return plantillas.reduce((conteo, p) => {
    p.hashtags.forEach(tag => {
      conteo[tag] = (conteo[tag] ?? 0) + 1;   // ?? 0: la primera vez el tag aún no existe
    });
    return conteo;
  }, {});
}

// HU4 · Las plantillas que se VEN: el estado no cambia, solo la vista
function plantillasVisibles(plantillas, filtro) {
  const texto = filtro.trim().toLowerCase().replace("#", "");
  if (texto === "") return plantillas;
  return plantillas.filter(p => p.hashtags.some(tag => tag.includes(texto)));
}


// ---------------------------------------------------------
// render(): limpia y redibuja TODO desde el estado
// ---------------------------------------------------------
const lista = document.getElementById("listaPlantillas");
const LARGO_TARJETA = 90;

function crearTarjeta(plantilla) {
  // ⚠️ JSON no guarda objetos Date: al cargar, fecha llega como TEXTO.
  // new Date(...) la "rehidrata" para que toLocaleDateString funcione.
  const fechaTexto = new Date(plantilla.fecha).toLocaleDateString("es-PE");
  // Logro 3 · si fue editada, se muestra también esa fecha
  const editada = plantilla.editadaEl
    ? `<span class="block text-[10px] text-amber-600">editada ${new Date(plantilla.editadaEl).toLocaleDateString("es-PE")}</span>`
    : "";
  const texto = plantilla.mensaje.length > LARGO_TARJETA
    ? plantilla.mensaje.slice(0, LARGO_TARJETA) + "…"
    : plantilla.mensaje;
  const enEdicion = plantilla.id === state.editandoId;

  const li = document.createElement("li");
  li.className = `bg-white p-4 rounded-lg shadow flex flex-col ${enEdicion ? "ring-2 ring-amber-400" : ""}`;
  // data-id en los botones: así la delegación sabe a qué plantilla pertenece cada clic
  li.innerHTML = `
    <div class="flex items-start justify-between gap-2">
      <strong class="titulo text-slate-800"></strong>
      <span class="text-xs text-slate-400 shrink-0 text-right">${fechaTexto}${editada}</span>
    </div>
    <p class="mensaje text-sm text-slate-600 mt-1 whitespace-pre-wrap"></p>
    <div class="etiquetas flex flex-wrap gap-1 mt-2"></div>
    <div class="mt-auto pt-3 flex items-center justify-between gap-2">
      <span class="text-xs text-slate-400">${plantilla.mensaje.length} caracteres</span>
      <span class="flex gap-3">
        <button type="button" class="btn-editar text-xs font-semibold text-amber-700 hover:text-amber-800" data-id="${plantilla.id}">✏️ Editar</button>
        <button type="button" class="btn-eliminar text-xs font-semibold text-red-600 hover:text-red-700" data-id="${plantilla.id}">🗑️ Eliminar</button>
      </span>
    </div>`;
  li.querySelector(".titulo").textContent = plantilla.titulo;
  li.querySelector(".mensaje").textContent = texto;
  // aria-label con el título: el lector de pantalla dice "Eliminar Bienvenida a un curso"
  li.querySelector(".btn-editar").setAttribute("aria-label", `Editar ${plantilla.titulo}`);
  li.querySelector(".btn-eliminar").setAttribute("aria-label", `Eliminar ${plantilla.titulo}`);

  const etiquetas = li.querySelector(".etiquetas");
  plantilla.hashtags.forEach(tag => {
    const span = document.createElement("span");
    span.className = "text-xs bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded-full";
    span.textContent = tag;
    etiquetas.appendChild(span);
  });

  return li;
}

function render() {
  lista.innerHTML = "";

  const visibles = plantillasVisibles(state.plantillas, state.filtro);   // HU4 · vista derivada

  if (state.plantillas.length === 0) {
    lista.innerHTML = `<li class="text-slate-500 sm:col-span-2">Aún no tienes plantillas. Crea la primera con el formulario.</li>`;
  } else if (visibles.length === 0) {
    const vacio = document.createElement("li");
    vacio.className = "text-slate-500 sm:col-span-2";
    vacio.textContent = `🔍 Ninguna plantilla tiene un hashtag con "${state.filtro.trim()}".`;
    lista.appendChild(vacio);
  }

  visibles.forEach(p => lista.appendChild(crearTarjeta(p)));

  renderSelector();
  renderStats();   // al final de render(): siempre al día
  guardar();       // C15 · HU1 · el estado ya cambió: persístelo (persistence.js)
}

// HU3 · Panel de estadísticas
const total = document.getElementById("total");
const conteoHashtags = document.getElementById("conteo-hashtags");

function renderStats() {
  // Cuenta el ESTADO REAL, no las visibles: el total no baja al filtrar
  total.textContent = `${state.plantillas.length} plantilla(s)`;

  const conteo = contarPorHashtag(state.plantillas);
  // Object.entries convierte { "#ventas": 2 } en [["#ventas", 2]]; se ordena de mayor a menor
  const filas = Object.entries(conteo).sort((a, b) => b[1] - a[1]);

  conteoHashtags.innerHTML = "";
  filas.forEach(([tag, cantidad]) => {
    const chip = document.createElement("button");
    chip.type = "button";
    chip.dataset.tag = tag;   // Extra · al hacer clic, filtra por ese hashtag
    chip.className = "text-xs bg-slate-100 hover:bg-emerald-100 text-slate-700 px-2 py-0.5 rounded-full transition";
    chip.textContent = `${tag} · ${cantidad}`;
    conteoHashtags.appendChild(chip);
  });
}

const selector = document.getElementById("selector");

function renderSelector() {
  const elegido = selector.value;   // conserva la elección al redibujar
  selector.innerHTML = "";
  state.plantillas.forEach(p => {
    const opcion = document.createElement("option");
    opcion.value = p.id;            // C14: por id (antes, la posición en el array, que cambia al eliminar)
    opcion.textContent = p.titulo;
    selector.appendChild(opcion);
  });
  if (state.plantillas.some(p => p.id === elegido)) selector.value = elegido;
}


// ---------------------------------------------------------
// HU1 + HU2 · DELEGACIÓN DE EVENTOS
// Un solo listener en la <ul> atiende los clics de TODAS las tarjetas.
// Sobrevive a cada render(), porque la <ul> nunca se borra: solo su contenido.
// ---------------------------------------------------------
lista.addEventListener("click", function (e) {
  const id = e.target.dataset.id;   // dataset.id siempre es texto, igual que plantilla.id

  if (e.target.classList.contains("btn-eliminar")) {
    const plantilla = state.plantillas.find(p => p.id === id);
    if (!confirm(`¿Eliminar la plantilla "${plantilla.titulo}"?`)) return;
    eliminarPlantilla(id);
    render();
  }

  if (e.target.classList.contains("btn-editar")) {
    cargarEnFormulario(id);
  }
});


// ---------------------------------------------------------
// Formulario: crea o, si hay editandoId, actualiza
// ---------------------------------------------------------
const form = document.getElementById("form-plantilla");
const titulo = document.getElementById("titulo");
const hashtag = document.getElementById("hashtag");
const mensaje = document.getElementById("mensaje");
const tituloForm = document.getElementById("titulo-form");
const botonGuardar = document.getElementById("btn-guardar");
const botonCancelar = document.getElementById("btn-cancelar");

// HU2 · lleva los datos de la plantilla al formulario y entra en modo edición
function cargarEnFormulario(id) {
  const plantilla = state.plantillas.find(p => p.id === id);
  state.editandoId = id;
  titulo.value = plantilla.titulo;
  mensaje.value = plantilla.mensaje;
  hashtag.value = plantilla.hashtags.join(" ");   // join: la inversa de split

  tituloForm.textContent = "✏️ Editar plantilla";
  botonGuardar.textContent = "Guardar cambios";
  botonGuardar.classList.replace("bg-emerald-600", "bg-amber-500");
  botonCancelar.classList.remove("hidden");
  render();          // resalta la tarjeta que se edita
  titulo.focus();
}

function salirDeEdicion() {
  state.editandoId = null;
  form.reset();
  tituloForm.textContent = "➕ Nueva plantilla";
  botonGuardar.textContent = "Agregar plantilla";
  botonGuardar.classList.replace("bg-amber-500", "bg-emerald-600");
  botonCancelar.classList.add("hidden");
}

form.addEventListener("submit", function (evento) {
  evento.preventDefault();

  const tituloTexto = titulo.value.trim();
  const mensajeTexto = mensaje.value.trim();

  if (tituloTexto.length === 0 || mensajeTexto.length === 0) {
    alert("Título y mensaje son obligatorios");
    return;
  }

  const hashtags = normalizarHashtags(hashtag.value);

  if (state.editandoId) {
    // HU2 · actualiza EN SU LUGAR (no crea una copia nueva)
    editarPlantilla(state.editandoId, { titulo: tituloTexto, mensaje: mensajeTexto, hashtags });
  } else {
    agregarPlantilla(tituloTexto, mensajeTexto, hashtags);
  }

  salirDeEdicion();
  render();
  titulo.focus();
});

botonCancelar.addEventListener("click", function () {
  salirDeEdicion();
  render();
});


// ---------------------------------------------------------
// HU4 · Filtro por hashtag: reacciona mientras escribes
// ---------------------------------------------------------
const buscador = document.getElementById("buscador");

buscador.addEventListener("input", function () {
  state.filtro = buscador.value;   // el filtro también es parte del estado (y se persiste)
  render();
});

// Extra · clic en un hashtag del panel → filtra por él (otra vez delegación)
conteoHashtags.addEventListener("click", function (e) {
  const tag = e.target.dataset.tag;
  if (!tag) return;
  state.filtro = buscador.value = tag;
  render();
});


// ---------------------------------------------------------
// Generador (C13): elegir plantilla + datos reales → mensaje final → copiar
// ---------------------------------------------------------
const salida = document.getElementById("mensaje-final");
const avisoCopia = document.getElementById("aviso-copia");

document.getElementById("btn-generar").addEventListener("click", function () {
  const plantilla = state.plantillas.find(p => p.id === selector.value);
  if (!plantilla) {
    salida.textContent = "Primero crea una plantilla.";
    return;
  }
  const nombre = document.getElementById("valorNombre").value.trim();
  const curso = document.getElementById("valorCurso").value.trim();
  salida.textContent = generarMensajeFinal(plantilla, nombre, curso);
  avisoCopia.textContent = "";
});

document.getElementById("btn-copiar").addEventListener("click", async function () {
  if (salida.textContent === "") return;
  await navigator.clipboard.writeText(salida.textContent);
  avisoCopia.textContent = "✅ Copiado";
});


// ---------------------------------------------------------
// C15 · HU4 · Vaciar todo: limpiar el estado y renderizar (render → guardar → removeItem)
// ---------------------------------------------------------
document.getElementById("btn-vaciar").addEventListener("click", function () {
  if (state.plantillas.length === 0) return;
  if (!confirm(`¿Borrar las ${state.plantillas.length} plantillas? No se puede deshacer.`)) return;
  state.plantillas = [];
  salirDeEdicion();
  render();
});

// Logro 1 · Exportar: los datos "bonitos" (con sangría de 2 espacios) en la consola
document.getElementById("btn-exportar").addEventListener("click", function () {
  console.log(JSON.stringify(state.plantillas, null, 2));
  mostrarEstado("JSON en la consola (F12)");
});


// ---------------------------------------------------------
// Arranque: CARGAR el estado guardado y renderizar una vez
// ---------------------------------------------------------
const visitas = contarVisita();   // Logro 2
document.getElementById("visitas").textContent = `Abriste la app ${visitas} ${visitas === 1 ? "vez" : "veces"}`;

state.plantillas = cargar();                 // HU2 · JSON.parse (con try/catch)
state.filtro = cargarFiltro();               // HU5 · el filtro guardado
buscador.value = state.filtro;               //       y reflejado en el buscador

// Plantillas de ejemplo SOLO en la primera visita: si después vacías todo, no reaparecen
if (visitas === 1 && state.plantillas.length === 0) {
  agregarPlantilla(
    "Bienvenida a un curso",
    "Hola {nombre}, gracias por tu interés en {curso} de CETEMIN Training. Te comparto la información del curso. ¿Te gustaría que te reserve una vacante?",
    normalizarHashtags("bienvenida ventas")
  );
  agregarPlantilla(
    "Recordatorio de preventa",
    "Hola {nombre}, te recuerdo que la preventa de {curso} vence esta semana. Aprovecha el precio especial e inscríbete hoy.",
    normalizarHashtags("ventas preventa")
  );
  agregarPlantilla(
    "Envío de certificado",
    "Hola {nombre}, tu certificado de {curso} ya está disponible. Si tienes algún inconveniente para descargarlo, escríbeme por aquí.",
    normalizarHashtags("soporte")
  );
}

render();
