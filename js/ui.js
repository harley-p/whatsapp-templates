// =========================================================
// Pulso Training · Plantillas de WhatsApp para asesores
// Lab 16 · ui.js — LA INTERFAZ
//
// Responsabilidad: todo lo que toca el DOM: render(), el modal,
// el formulario, los listeners y el generador.
// Exporta: render y mostrarVisitas. Lo demás es privado a este archivo.
// =========================================================

import {
  state,
  agregarPlantilla, quitarPlantilla, editarPlantilla, vaciarPlantillas,
  normalizarHashtags, generarMensajeFinal,
  contarPorHashtag, plantillasVisibles
} from "./state.js";
import { guardar } from "./storage.js";
import { limpiarCelular, esCelularValido, crearEnlaceWhatsApp } from "./whatsapp.js";   // HU propia 1
import { CURSOS, buscarCurso, formatearSoles, aplicarDatosCurso, variablesPendientes } from "./catalogo.js";   // HU propia 2

// Con type="module" el script se ejecuta cuando el HTML ya está listo:
// estos getElementById siempre encuentran sus elementos.
const lista = document.getElementById("listaPlantillas");
const total = document.getElementById("total");
const conteoHashtags = document.getElementById("conteo-hashtags");
const selector = document.getElementById("selector");
const buscador = document.getElementById("buscador");
const btnLimpiar = document.getElementById("btn-limpiar");
const selectorOrden = document.getElementById("orden");
const indicador = document.getElementById("estado");
const LARGO_TARJETA = 90;


// =========================================================
// render(): limpia y redibuja TODO desde el estado
// =========================================================
export function render() {
  const visibles = plantillasVisibles();   // ya viene filtrada Y ordenada (state.js)
  lista.innerHTML = "";

  // HU2 · Dos vacíos distintos: "no hay nada creado" vs. "el filtro no encuentra nada"
  if (visibles.length === 0) {
    lista.appendChild(crearEstadoVacio());
  } else {
    visibles.forEach(plantilla => lista.appendChild(crearTarjeta(plantilla)));
  }

  renderSelector();
  renderStats();
  sincronizarControles();

  // Persistir. guardar() solo guarda; el mensaje en pantalla es trabajo de la interfaz.
  const guardado = guardar();
  mostrarEstado(
    !guardado ? "⚠️ No se pudo guardar" : state.plantillas.length > 0 ? "Guardado ✓" : "Vacío",
    !guardado
  );
}

function crearEstadoVacio() {
  const sinPlantillas = state.plantillas.length === 0;
  const li = document.createElement("li");
  li.className = "sm:col-span-2 text-center text-slate-400 py-10 bg-white/60 rounded-xl border border-dashed border-slate-300";
  li.innerHTML = `
    <div class="text-4xl mb-2" aria-hidden="true">${sinPlantillas ? "📭" : "🔍"}</div>
    <p class="vacio-texto font-medium text-slate-500"></p>
    <p class="vacio-ayuda text-sm mt-1"></p>`;
  // textContent: el filtro lo escribe el usuario, no se interpreta como HTML
  li.querySelector(".vacio-texto").textContent = sinPlantillas
    ? "Aún no tienes plantillas. ¡Crea la primera!"
    : `No se encontraron plantillas con "${state.filtro.trim()}".`;
  // Un buen estado vacío le dice al usuario QUÉ HACER
  li.querySelector(".vacio-ayuda").textContent = sinPlantillas
    ? "Usa el formulario de la izquierda."
    : "Prueba con otro hashtag o pulsa ✕ para ver todas.";
  return li;
}

function crearTarjeta(plantilla) {
  // JSON guarda las fechas como TEXTO: new Date(...) las "rehidrata" (C15)
  const fechaTexto = new Date(plantilla.fecha).toLocaleDateString("es-PE");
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

// Panel de datos derivados: cuenta el ESTADO REAL, no las visibles (el total no baja al filtrar)
function renderStats() {
  total.textContent = `${state.plantillas.length} plantilla(s)`;

  const filas = Object.entries(contarPorHashtag(state.plantillas)).sort((a, b) => b[1] - a[1]);
  conteoHashtags.innerHTML = "";
  filas.forEach(([tag, cantidad]) => {
    const chip = document.createElement("button");
    chip.type = "button";
    chip.dataset.tag = tag;   // clic en el chip → filtra por ese hashtag
    chip.className = "text-xs bg-slate-100 hover:bg-emerald-100 text-slate-700 px-2 py-0.5 rounded-full transition";
    chip.textContent = `${tag} · ${cantidad}`;
    conteoHashtags.appendChild(chip);
  });
}

function renderSelector() {
  const elegido = selector.value;   // conserva la elección al redibujar
  selector.innerHTML = "";
  state.plantillas.forEach(plantilla => {
    const opcion = document.createElement("option");
    opcion.value = plantilla.id;
    opcion.textContent = plantilla.titulo;
    selector.appendChild(opcion);
  });
  if (state.plantillas.some(plantilla => plantilla.id === elegido)) selector.value = elegido;
}

// Los controles reflejan el estado (sirve al arrancar y al filtrar desde un chip)
function sincronizarControles() {
  if (buscador.value !== state.filtro) buscador.value = state.filtro;
  selectorOrden.value = state.orden;
  btnLimpiar.classList.toggle("hidden", state.filtro === "");   // Logro 3 · ✕ solo si hay filtro
}

function mostrarEstado(texto, esError = false) {
  indicador.textContent = texto;
  indicador.classList.toggle("text-red-600", esError);
}

export function mostrarVisitas(visitas) {
  document.getElementById("visitas").textContent =
    `Abriste la app ${visitas} ${visitas === 1 ? "vez" : "veces"}`;
}


// =========================================================
// HU1 · Modal de confirmación propio y reutilizable
// =========================================================
const modal = document.getElementById("modal");
const modalTexto = document.getElementById("modal-texto");
const modalConfirmar = document.getElementById("modal-confirmar");
const modalCancelar = document.getElementById("modal-cancelar");
let accionPendiente = null;    // QUÉ ejecutar si el usuario acepta (una función)
let focoAnterior = null;       // A11y · a dónde vuelve el foco al cerrar

function pedirConfirmacion(mensaje, accion, textoBoton = "Eliminar") {
  modalTexto.textContent = mensaje;
  modalConfirmar.textContent = textoBoton;
  accionPendiente = accion;
  focoAnterior = document.activeElement;
  modal.classList.remove("hidden");   // mostrar
  modalCancelar.focus();              // A11y · el foco empieza en la opción SEGURA
}

function cerrarModal() {
  modal.classList.add("hidden");      // ocultar
  accionPendiente = null;
  focoAnterior?.focus();
}

modalCancelar.addEventListener("click", cerrarModal);   // cancelar: no hace nada más

modalConfirmar.addEventListener("click", function () {
  const accion = accionPendiente;     // se guarda antes, porque cerrarModal() la limpia
  cerrarModal();
  if (accion) accion();               // ejecuta la acción guardada
});

// Logro 1 · Cerrar al hacer clic en el fondo oscuro (no en el cuadro blanco)
modal.addEventListener("click", function (evento) {
  if (evento.target === modal) cerrarModal();
});

// A11y · Escape también cierra
document.addEventListener("keydown", function (evento) {
  if (evento.key === "Escape" && !modal.classList.contains("hidden")) cerrarModal();
});

// Eliminar UNA plantilla: pide confirmación y le pasa la acción (render() ya persiste)
function eliminarPlantilla(id) {
  const plantilla = state.plantillas.find(p => p.id === id);
  pedirConfirmacion(`¿Eliminar la plantilla "${plantilla.titulo}"?`, function () {
    quitarPlantilla(id);
    if (state.editandoId === id) salirDeEdicion();   // si estabas editando la que borraste
    render();
  });
}

// Vaciar TODO: el mismo modal, otra acción
document.getElementById("btn-vaciar").addEventListener("click", function () {
  if (state.plantillas.length === 0) {
    mostrarEstado("No hay nada que vaciar");
    return;
  }
  pedirConfirmacion(
    `Esto borrará TODAS tus plantillas (${state.plantillas.length}). ¿Continuar?`,
    function () {
      vaciarPlantillas();
      salirDeEdicion();
      render();   // render → guardar(); como queda vacío, guardar() borra la clave
    },
    "Vaciar todo"
  );
});


// =========================================================
// Delegación de eventos en la lista (C14)
// =========================================================
lista.addEventListener("click", function (evento) {
  const id = evento.target.dataset.id;
  if (evento.target.classList.contains("btn-eliminar")) eliminarPlantilla(id);
  if (evento.target.classList.contains("btn-editar")) cargarEnFormulario(id);
});


// =========================================================
// Formulario: crea o, si hay editandoId, actualiza
// (agregar y editar NO piden confirmación: no son irreversibles)
// =========================================================
const form = document.getElementById("form-plantilla");
const titulo = document.getElementById("titulo");
const hashtag = document.getElementById("hashtag");
const mensaje = document.getElementById("mensaje");
const tituloForm = document.getElementById("titulo-form");
const botonGuardar = document.getElementById("btn-guardar");
const botonCancelar = document.getElementById("btn-cancelar");

function cargarEnFormulario(id) {
  const plantilla = state.plantillas.find(p => p.id === id);
  state.editandoId = id;
  titulo.value = plantilla.titulo;
  mensaje.value = plantilla.mensaje;
  hashtag.value = plantilla.hashtags.join(" ");

  tituloForm.textContent = "✏️ Editar plantilla";
  botonGuardar.textContent = "Guardar cambios";
  botonGuardar.classList.replace("bg-emerald-600", "bg-amber-500");
  botonCancelar.classList.remove("hidden");
  render();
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
  state.editandoId
    ? editarPlantilla(state.editandoId, { titulo: tituloTexto, mensaje: mensajeTexto, hashtags })
    : agregarPlantilla(tituloTexto, mensajeTexto, hashtags);

  salirDeEdicion();
  render();
  titulo.focus();
});

botonCancelar.addEventListener("click", function () {
  salirDeEdicion();
  render();
});


// =========================================================
// Filtro, limpiar filtro y orden: cambian el estado → render()
// =========================================================
buscador.addEventListener("input", function () {
  state.filtro = buscador.value;
  render();
});

// Logro 3 · ✕ limpia el buscador y vuelven todas
btnLimpiar.addEventListener("click", function () {
  state.filtro = "";
  render();
  buscador.focus();
});

// Clic en un hashtag del resumen → filtra por él (delegación)
conteoHashtags.addEventListener("click", function (evento) {
  const tag = evento.target.dataset.tag;
  if (!tag) return;
  state.filtro = tag;
  render();
});

// HU4 · El orden vive en el estado
selectorOrden.addEventListener("change", function (evento) {
  state.orden = evento.target.value;
  render();
});


// =========================================================
// Generador (C13): plantilla + datos reales → mensaje final → copiar
// =========================================================
const salida = document.getElementById("mensaje-final");
const avisoCopia = document.getElementById("aviso-copia");
const avisoEnvio = document.getElementById("aviso-envio");
const avisoVariables = document.getElementById("aviso-variables");
const campoCurso = document.getElementById("valorCurso");
const infoCurso = document.getElementById("info-curso");

// HU propia 2 · Llenar las sugerencias del campo Curso con el catálogo (una sola vez)
const listaCursos = document.getElementById("lista-cursos");
CURSOS.forEach(curso => {
  const opcion = document.createElement("option");
  opcion.value = curso.nombre;
  listaCursos.appendChild(opcion);
});

// Al elegir o escribir un curso, muestra sus datos debajo del campo
campoCurso.addEventListener("input", function () {
  const curso = buscarCurso(campoCurso.value);
  infoCurso.textContent = curso
    ? `${curso.tipo} · ${curso.horas} h · ${formatearSoles(curso.precio)} (preventa ${formatearSoles(curso.preventa)})`
    : "";
});

// Arma el mensaje con lo que hay AHORA en el formulario (o null si no hay plantilla).
// La usan "Generar" y "Enviar": así nunca se envía un mensaje desactualizado.
function generarDesdeFormulario() {
  const plantilla = state.plantillas.find(p => p.id === selector.value);
  if (!plantilla) {
    salida.textContent = "Primero crea una plantilla.";
    return null;
  }
  const nombre = document.getElementById("valorNombre").value.trim();
  const datosCurso = buscarCurso(campoCurso.value);   // HU propia 2 · el curso del catálogo, o undefined
  // si está en el catálogo se usa su nombre oficial ("train the trainer" → "Train the Trainer")
  const curso = datosCurso?.nombre ?? campoCurso.value.trim();
  // 1) {nombre} y {curso} (C13)  →  2) {precio}, {preventa}, {horas} si el curso está en el catálogo
  const mensajeFinal = aplicarDatosCurso(generarMensajeFinal(plantilla, nombre, curso), datosCurso);
  salida.textContent = mensajeFinal;
  avisoCopia.textContent = "";

  // HU propia 2 · si quedó algo como {precio}, avisarlo (no se envía así a un cliente)
  const pendientes = variablesPendientes(mensajeFinal);
  avisoVariables.textContent = pendientes.length > 0
    ? `⚠️ Falta completar ${pendientes.join(", ")}. Elige un curso del catálogo.`
    : "";
  avisoVariables.classList.toggle("hidden", pendientes.length === 0);
  return mensajeFinal;
}

document.getElementById("btn-generar").addEventListener("click", generarDesdeFormulario);

document.getElementById("btn-copiar").addEventListener("click", async function () {
  if (salida.textContent === "") return;
  await navigator.clipboard.writeText(salida.textContent);
  avisoCopia.textContent = "✅ Copiado";
});

// HU propia 1 · Enviar por WhatsApp: valida el celular y abre wa.me con el mensaje ya escrito
document.getElementById("btn-enviar").addEventListener("click", function () {
  const mensajeFinal = generarDesdeFormulario();
  if (!mensajeFinal) return;

  // HU propia 2 · no se envía un mensaje con variables sin reemplazar
  if (variablesPendientes(mensajeFinal).length > 0) {
    avisoEnvio.textContent = "⚠️ Completa el mensaje antes de enviarlo.";
    avisoEnvio.classList.add("text-red-600");
    campoCurso.focus();
    return;
  }

  const celular = limpiarCelular(document.getElementById("valorCelular").value);
  if (!esCelularValido(celular)) {
    avisoEnvio.textContent = "⚠️ Escribe un celular de 9 dígitos que empiece con 9.";
    avisoEnvio.classList.add("text-red-600");
    document.getElementById("valorCelular").focus();
    return;
  }

  avisoEnvio.textContent = `Abriendo WhatsApp para +51 ${celular}…`;
  avisoEnvio.classList.remove("text-red-600");
  // "_blank": nueva pestaña · "noopener": esa pestaña no puede controlar esta
  window.open(crearEnlaceWhatsApp(celular, mensajeFinal), "_blank", "noopener");
});

// C15 · Logro 1 · Ver el JSON "bonito" en la consola
document.getElementById("btn-exportar").addEventListener("click", function () {
  console.log(JSON.stringify(state.plantillas, null, 2));
  mostrarEstado("JSON en la consola (F12)");
});
