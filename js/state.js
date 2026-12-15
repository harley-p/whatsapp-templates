// =========================================================
// Pulso Training · Plantillas de WhatsApp para asesores
// Lab 16 · state.js — EL ESTADO y la lógica que lo cambia o lo deriva
//
// Responsabilidad: datos puros. Este archivo NO toca el DOM ni localStorage.
// Exporta: state, el CRUD, los métodos de texto y los datos derivados.
// =========================================================

import { Template } from "./models/Template.js";


// ---------------------------------------------------------
// Estado central: la única fuente de verdad
// ---------------------------------------------------------
export const state = {
  plantillas: [],
  editandoId: null,     // id de la plantilla que se está editando (null = creando una nueva)
  filtro: "",           // texto del buscador
  orden: "recientes"    // C16 · HU4 · "recientes" | "antiguas" | "alfabetico"
};


// ---------------------------------------------------------
// CRUD inmutable: cada cambio crea un array NUEVO (C14)
// ---------------------------------------------------------
export function agregarPlantilla(titulo, mensaje, hashtags) {
  const nueva = new Template(titulo, mensaje, hashtags);
  state.plantillas = [...state.plantillas, nueva];   // spread: copia + la nueva al final
}

// Solo cambia el estado. La confirmación (modal) la pide ui.js ANTES de llamar aquí.
export function quitarPlantilla(id) {
  state.plantillas = state.plantillas.filter(plantilla => plantilla.id !== id);
}

export function editarPlantilla(id, cambios) {
  state.plantillas = state.plantillas.map(plantilla =>
    // { ...plantilla } copia; ...cambios pisa título, mensaje y hashtags; editadaEl = fecha de edición
    plantilla.id === id ? { ...plantilla, ...cambios, editadaEl: new Date() } : plantilla
  );
}

export function vaciarPlantillas() {
  state.plantillas = [];
}


// ---------------------------------------------------------
// Métodos de String (C13)
// ---------------------------------------------------------
export function normalizarHashtag(texto) {
  const limpio = texto.trim().toLowerCase();
  return limpio.startsWith("#") ? limpio : "#" + limpio;
}

// "ventas  #Preventa ventas" → ["#ventas", "#preventa"]
export function normalizarHashtags(texto) {
  return texto
    .split(" ")
    .filter(parte => parte.trim() !== "")
    .map(normalizarHashtag)
    .filter((tag, i, lista) => lista.indexOf(tag) === i);   // sin repetidos
}

export function generarMensajeFinal(plantilla, valorNombre, valorCurso) {
  return plantilla.mensaje
    .replaceAll("{nombre}", valorNombre)
    .replaceAll("{curso}", valorCurso);
}


// ---------------------------------------------------------
// Datos derivados: NO se guardan, se CALCULAN en cada render() (C14)
// ---------------------------------------------------------

// { "#ventas": 2, "#soporte": 1 } — cada plantilla puede tener varios hashtags
export function contarPorHashtag(plantillas) {
  return plantillas.reduce((conteo, plantilla) => {
    plantilla.hashtags.forEach(tag => {
      conteo[tag] = (conteo[tag] ?? 0) + 1;
    });
    return conteo;
  }, {});
}

// C16 · HU4 · Ordenar. Privada: no lleva export porque solo la usa plantillasVisibles().
// ⚠️ .sort() MUTA el array: por eso primero se copia con [...] (inmutabilidad, C14).
// El comparador (a, b) devuelve negativo → a va antes; positivo → b va antes.
function ordenar(plantillas) {
  const copia = [...plantillas];

  if (state.orden === "alfabetico") {
    // Logro 2 · localeCompare respeta tildes y no distingue mayúsculas ("árbol" junto a "arena")
    return copia.sort((a, b) => a.titulo.localeCompare(b.titulo, "es", { sensitivity: "base" }));
  }

  return state.orden === "antiguas"
    ? copia.sort((a, b) => new Date(a.fecha) - new Date(b.fecha))   // más antiguas primero
    : copia.sort((a, b) => new Date(b.fecha) - new Date(a.fecha));  // más recientes primero
}

// Las plantillas que se VEN: primero filtra, luego ordena. El estado no cambia, solo la vista.
export function plantillasVisibles() {
  const texto = (state.filtro ?? "").trim().toLowerCase().replace("#", "");
  const filtradas = texto === ""
    ? state.plantillas
    : state.plantillas.filter(plantilla => plantilla.hashtags.some(tag => tag.includes(texto)));
  return ordenar(filtradas);
}
