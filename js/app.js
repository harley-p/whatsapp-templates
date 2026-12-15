// =========================================================
// Pulso Training · Plantillas de WhatsApp para asesores
// Lab 16 · app.js — EL ARRANQUE
//
// Ya no define nada: solo IMPORTA las piezas y arranca la app.
// index.html carga únicamente este archivo (<script type="module">);
// el navegador sigue los import y trae el resto solo.
//
//   app.js ──► state.js   ──► models/Template.js
//          ──► storage.js ──► state.js
//          ──► ui.js      ──► state.js + storage.js
// =========================================================

import { state, agregarPlantilla, normalizarHashtags } from "./state.js";
import { cargar, cargarFiltro, cargarOrden, contarVisita } from "./storage.js";
import { render, mostrarVisitas } from "./ui.js";

const visitas = contarVisita();
mostrarVisitas(visitas);

// 1. Cargar lo guardado en el estado
state.plantillas = cargar();
state.filtro = cargarFiltro();
state.orden = cargarOrden();

// 2. Plantillas de ejemplo SOLO en la primera visita (si luego vacías todo, no reaparecen)
if (visitas === 1 && state.plantillas.length === 0) {
  agregarPlantilla(
    "Bienvenida a un curso",
    "Hola {nombre}, gracias por tu interés en {curso} de CETEMIN Training. Te comparto la información del curso. ¿Te gustaría que te reserve una vacante?",
    normalizarHashtags("bienvenida ventas")
  );
  agregarPlantilla(
    "Recordatorio de preventa",
    "Hola {nombre}, te recuerdo que la preventa de {curso} ({horas}) vence esta semana: {preventa} en lugar de {precio}. ¿Te reservo la vacante?",
    normalizarHashtags("ventas preventa")
  );
  agregarPlantilla(
    "Envío de certificado",
    "Hola {nombre}, tu certificado de {curso} ya está disponible. Si tienes algún inconveniente para descargarlo, escríbeme por aquí.",
    normalizarHashtags("soporte")
  );
}

// 3. Pintar una vez (render → guardar)
render();
