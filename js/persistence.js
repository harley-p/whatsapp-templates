// =========================================================
// Pulso Training · Plantillas de WhatsApp para asesores
// Lab 15 (Code 201): JSON y localStorage
//
// Convención del proyecto: TODA la persistencia vive en este archivo.
// localStorage solo guarda TEXTO:
//   guardar → JSON.stringify (objeto → texto)   ·   cargar → JSON.parse (texto → objeto)
// =========================================================

const CLAVE = "whatsapp-templates";                   // la "etiqueta" de las plantillas
const CLAVE_FILTRO = "whatsapp-templates-filtro";     // HU5 · el filtro del buscador
const CLAVE_VISITAS = "whatsapp-templates-visitas";   // Logro 2 · contador de aperturas


// ---------------------------------------------------------
// HU1 + HU4 + HU5 · Guardar (se llama al final de render(): todo cambio termina ahí)
// ---------------------------------------------------------
// ¿Puede usar `state` si este archivo carga antes que app.js? Sí: el cuerpo de una función
// se ejecuta al LLAMARLA, no al definirla. Cuando render() llama a guardar(), state ya existe.
function guardar() {
  try {
    // HU4 · ternario: si no queda nada, BORRA la clave (no deja "[]"); si hay, guarda el texto
    state.plantillas.length === 0
      ? localStorage.removeItem(CLAVE)
      : localStorage.setItem(CLAVE, JSON.stringify(state.plantillas));

    // HU5 · el filtro ya es texto: va directo, sin JSON.stringify
    localStorage.setItem(CLAVE_FILTRO, state.filtro ?? "");

    mostrarEstado(state.plantillas.length > 0 ? "Guardado ✓" : "Vacío");
  } catch (error) {
    // setItem puede fallar si el almacenamiento está lleno o bloqueado (modo privado estricto)
    console.error("No se pudo guardar:", error);
    mostrarEstado("⚠️ No se pudo guardar", true);
  }
}


// ---------------------------------------------------------
// HU2 + HU3 · Cargar al abrir, a prueba de datos corruptos
// ---------------------------------------------------------
function cargar() {
  const guardado = localStorage.getItem(CLAVE);   // texto, o null si nunca se guardó
  if (!guardado) return [];                        // primera vez: lista vacía, sin errores

  try {
    const datos = JSON.parse(guardado);            // intenta reconstruir

    // Extra · JSON válido pero con otra forma (ej. "123" o {}) también se trata como dañado
    if (!Array.isArray(datos)) throw new Error("Lo guardado no es una lista de plantillas");

    // Solo se aceptan plantillas con título y mensaje; los hashtags faltantes quedan en []
    return datos
      .filter(p => typeof p?.titulo === "string" && typeof p?.mensaje === "string")
      .map(p => ({ ...p, hashtags: Array.isArray(p.hashtags) ? p.hashtags : [] }));
  } catch (error) {
    console.warn("Datos corruptos, empiezo de cero:", error);
    return [];                                     // si falla, no rompas: lista vacía
  }
}

// HU5 · el filtro guardado (o vacío si no había)
function cargarFiltro() {
  return localStorage.getItem(CLAVE_FILTRO) ?? "";
}


// ---------------------------------------------------------
// Logro 2 · Contador persistente de aperturas
// ---------------------------------------------------------
function contarVisita() {
  const visitas = Number(localStorage.getItem(CLAVE_VISITAS) ?? 0) + 1;   // texto → número
  localStorage.setItem(CLAVE_VISITAS, visitas);                          // número → texto (solo)
  return visitas;
}


// ---------------------------------------------------------
// HU4 · Indicador de estado (#estado)
// ---------------------------------------------------------
function mostrarEstado(texto, esError = false) {
  const estado = document.getElementById("estado");
  estado.textContent = texto;
  estado.classList.toggle("text-red-600", esError);
}
