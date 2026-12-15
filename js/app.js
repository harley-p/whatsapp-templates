// =========================================================
// Pulso Training · Plantillas de WhatsApp para asesores
// Lab 13 (Code 201): modelado de datos y manipulación de texto
//
// El asesor guarda sus mensajes frecuentes (bienvenida, preventa, recordatorio…)
// con variables como {nombre} y {curso}, y los convierte en el mensaje final.
// Hoy todo vive en memoria: si recargas, se pierde (en C15 llega localStorage).
// =========================================================


// ---------------------------------------------------------
// HU1 · Estado central: la única fuente de verdad
// ---------------------------------------------------------
const state = { plantillas: [] };

function agregarPlantilla(titulo, mensaje, hashtags) {
  const nueva = new Template(titulo, mensaje, hashtags);
  state.plantillas.push(nueva);   // agrega la nueva plantilla al estado
}


// ---------------------------------------------------------
// HU3 · Métodos de String: limpiar y normalizar
// ---------------------------------------------------------

// Un hashtag: sin espacios, en minúscula y siempre con #
function normalizarHashtag(texto) {
  const limpio = texto.trim().toLowerCase();            // " Ventas " → "ventas"
  return limpio.startsWith("#") ? limpio : "#" + limpio; // asegura el #
}

// Varios hashtags escritos en un solo campo: "Ventas  #PREVENTA" → ["#ventas", "#preventa"]
function normalizarHashtags(texto) {
  return texto
    .split(" ")                                  // parte el texto en una lista por los espacios
    .filter(parte => parte.trim() !== "")        // descarta los "huecos" de espacios dobles
    .map(normalizarHashtag)                      // normaliza cada uno
    .filter((tag, i, lista) => lista.indexOf(tag) === i);   // sin repetidos (#ventas #VENTAS)
}


// ---------------------------------------------------------
// HU4 · Mensaje final: sustituir variables
// Logro 3 · Más variables: {nombre} y {curso} encadenando .replaceAll()
// ---------------------------------------------------------
function generarMensajeFinal(plantilla, valorNombre, valorCurso) {
  return plantilla.mensaje
    .replaceAll("{nombre}", valorNombre)   // replaceAll cambia TODAS las apariciones
    .replaceAll("{curso}", valorCurso);
}


// ---------------------------------------------------------
// HU2 · Estado → render(): limpia y redibuja TODO desde el estado
// ---------------------------------------------------------
const lista = document.getElementById("listaPlantillas");
const LARGO_TARJETA = 90;   // Logro 2: caracteres visibles en la tarjeta

function crearTarjeta(plantilla) {
  const fechaTexto = plantilla.fecha.toLocaleDateString("es-PE");   // Date → texto legible

  // Logro 2 · Recortar en la tarjeta para que la rejilla quede pareja
  const texto = plantilla.mensaje.length > LARGO_TARJETA
    ? plantilla.mensaje.slice(0, LARGO_TARJETA) + "…"
    : plantilla.mensaje;

  const li = document.createElement("li");
  li.className = "bg-white p-4 rounded-lg shadow flex flex-col";
  // Estructura con innerHTML; el texto que escribió el usuario se pone con textContent
  // para que nunca se interprete como HTML
  li.innerHTML = `
    <div class="flex items-start justify-between gap-2">
      <strong class="titulo text-slate-800"></strong>
      <span class="text-xs text-slate-400 shrink-0">${fechaTexto}</span>
    </div>
    <p class="mensaje text-sm text-slate-600 mt-1 whitespace-pre-wrap"></p>
    <div class="etiquetas flex flex-wrap gap-1 mt-2"></div>
    <p class="mt-auto pt-2 text-xs text-slate-400">${plantilla.mensaje.length} caracteres</p>`;   // Logro 1
  li.querySelector(".titulo").textContent = plantilla.titulo;
  li.querySelector(".mensaje").textContent = texto;

  // Los hashtags como etiquetas separadas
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
  lista.innerHTML = "";                                  // 1. limpia lo anterior

  if (state.plantillas.length === 0) {
    lista.innerHTML = `<li class="text-slate-500 sm:col-span-2">Aún no tienes plantillas. Crea la primera con el formulario.</li>`;
  }

  state.plantillas.forEach(function (plantilla) {
    lista.appendChild(crearTarjeta(plantilla));          // 2. agrega un nodo por dato
  });

  renderSelector();                                      // el <select> también refleja el estado
}

// Llena el <select> del generador: value = posición de la plantilla en el array
const selector = document.getElementById("selector");

function renderSelector() {
  selector.innerHTML = state.plantillas
    .map((plantilla, indice) => `<option value="${indice}"></option>`)
    .join("");
  // el título lo pone textContent (texto del usuario)
  selector.querySelectorAll("option").forEach((opcion, indice) => {
    opcion.textContent = state.plantillas[indice].titulo;
  });
}


// ---------------------------------------------------------
// Formulario: limpiar → validar → agregar → render
// ---------------------------------------------------------
const form = document.getElementById("form-plantilla");
const titulo = document.getElementById("titulo");
const hashtag = document.getElementById("hashtag");
const mensaje = document.getElementById("mensaje");

form.addEventListener("submit", function (evento) {
  evento.preventDefault();

  const tituloTexto = titulo.value.trim();
  const mensajeTexto = mensaje.value.trim();

  if (tituloTexto.length === 0 || mensajeTexto.length === 0) {   // validación
    alert("Título y mensaje son obligatorios");
    return;
  }

  // Si no escribe hashtag, queda sin etiquetas (en vez de un "#" suelto)
  agregarPlantilla(tituloTexto, mensajeTexto, normalizarHashtags(hashtag.value));
  render();       // ← el estado cambió, redibujamos
  form.reset();
  titulo.focus();
});


// ---------------------------------------------------------
// HU4 · Generador: elegir plantilla + datos reales → mensaje final → copiar
// ---------------------------------------------------------
const salida = document.getElementById("mensaje-final");
const avisoCopia = document.getElementById("aviso-copia");

document.getElementById("btn-generar").addEventListener("click", function () {
  const plantilla = state.plantillas[Number(selector.value)];   // la elegida en el select
  if (!plantilla) {
    salida.textContent = "Primero crea una plantilla.";
    return;
  }
  const nombre = document.getElementById("valorNombre").value.trim();
  const curso = document.getElementById("valorCurso").value.trim();
  salida.textContent = generarMensajeFinal(plantilla, nombre, curso);   // mensaje completo, sin recortar
  avisoCopia.textContent = "";
});

document.getElementById("btn-copiar").addEventListener("click", async function () {
  if (salida.textContent === "") return;
  await navigator.clipboard.writeText(salida.textContent);   // lleva el texto al portapapeles
  avisoCopia.textContent = "✅ Copiado";                     // confirmación visible
});


// ---------------------------------------------------------
// Plantillas de ejemplo para empezar (viven en memoria: se recrean al recargar)
// ---------------------------------------------------------
agregarPlantilla(
  "Bienvenida a un curso",
  "Hola {nombre}, gracias por tu interés en {curso} de CETEMIN Training. Te comparto la información del curso. ¿Te gustaría que te reserve una vacante?",
  normalizarHashtags("bienvenida Ventas")
);
agregarPlantilla(
  "Recordatorio de preventa",
  "Hola {nombre}, te recuerdo que la preventa de {curso} vence esta semana. Aprovecha el precio especial e inscríbete hoy.",
  normalizarHashtags("#PREVENTA  recordatorio")
);

render();
