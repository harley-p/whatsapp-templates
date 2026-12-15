// =========================================================
// Pulso Training · Plantillas de WhatsApp para asesores
// Lab 16 · storage.js — PERSISTENCIA (antes persistence.js, C15)
//
// Responsabilidad: leer y escribir en localStorage. NO toca el DOM:
// guardar() solo persiste y avisa si pudo (true/false); el mensaje lo pinta ui.js.
// localStorage solo guarda TEXTO: guardar → JSON.stringify · cargar → JSON.parse
// =========================================================

import { state } from "./state.js";

export const CLAVE = "whatsapp-templates";
export const CLAVE_FILTRO = "whatsapp-templates-filtro";
export const CLAVE_ORDEN = "whatsapp-templates-orden";       // C16 · el orden elegido también se recuerda
const CLAVE_VISITAS = "whatsapp-templates-visitas";           // privada: solo la usa contarVisita()

const ORDENES_VALIDOS = ["recientes", "antiguas", "alfabetico"];


// ---------------------------------------------------------
// Guardar: se llama al final de render(), así nunca se olvida
// ---------------------------------------------------------
export function guardar() {
  try {
    // si no queda nada, BORRA la clave (no deja "[]"); si hay, guarda el texto
    state.plantillas.length === 0
      ? localStorage.removeItem(CLAVE)
      : localStorage.setItem(CLAVE, JSON.stringify(state.plantillas));

    localStorage.setItem(CLAVE_FILTRO, state.filtro ?? "");   // ya es texto: sin stringify
    localStorage.setItem(CLAVE_ORDEN, state.orden);
    return true;
  } catch (error) {
    // setItem puede fallar si el almacenamiento está lleno o bloqueado
    console.error("No se pudo guardar:", error);
    return false;
  }
}


// ---------------------------------------------------------
// Cargar al abrir, a prueba de datos corruptos (C15)
// ---------------------------------------------------------
export function cargar() {
  const guardado = localStorage.getItem(CLAVE);   // texto, o null si nunca se guardó
  if (!guardado) return [];

  try {
    const datos = JSON.parse(guardado);
    // JSON válido pero con otra forma (ej. 123 o {}) también se trata como dañado
    if (!Array.isArray(datos)) throw new Error("Lo guardado no es una lista de plantillas");

    return datos
      .filter(p => typeof p?.titulo === "string" && typeof p?.mensaje === "string")
      .map(p => ({ ...p, hashtags: Array.isArray(p.hashtags) ? p.hashtags : [] }));
  } catch (error) {
    console.warn("Datos corruptos, empiezo de cero:", error);
    return [];
  }
}

export function cargarFiltro() {
  return localStorage.getItem(CLAVE_FILTRO) ?? "";
}

// Si alguien escribe un valor raro en DevTools, se vuelve al orden por defecto
export function cargarOrden() {
  const orden = localStorage.getItem(CLAVE_ORDEN);
  return ORDENES_VALIDOS.includes(orden) ? orden : "recientes";
}

// C15 · Logro 2 · contador persistente de aperturas
export function contarVisita() {
  const visitas = Number(localStorage.getItem(CLAVE_VISITAS) ?? 0) + 1;
  localStorage.setItem(CLAVE_VISITAS, visitas);
  return visitas;
}
