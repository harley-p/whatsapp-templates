// =========================================================
// Pulso Training · Plantillas de WhatsApp para asesores
// HU propia 1 · whatsapp.js — armar el enlace para enviar por WhatsApp
//
// Responsabilidad: texto puro (no toca el DOM ni localStorage).
// Gracias a los módulos ESM, esta función nueva es un archivo nuevo:
// ui.js lo importa y el resto de la app no cambia.
// =========================================================

const CODIGO_PERU = "51";

// "938 381 902" o "+51 938-381-902" → "938381902"
export function limpiarCelular(texto) {
  const soloDigitos = texto.replace(/\D/g, "");   // \D = todo lo que NO es dígito
  // si el asesor pegó el número con el 51 delante, se lo quitamos
  return soloDigitos.length === 11 && soloDigitos.startsWith(CODIGO_PERU)
    ? soloDigitos.slice(2)
    : soloDigitos;
}

// Celular peruano: 9 dígitos y empieza con 9
export function esCelularValido(celular) {
  return /^9\d{8}$/.test(celular);
}

// https://wa.me/51938381902?text=Hola%20Ana%2C...
// encodeURIComponent convierte espacios, tildes, comas y saltos de línea
// en un formato seguro para ir dentro de un enlace.
export function crearEnlaceWhatsApp(celular, mensaje) {
  return `https://wa.me/${CODIGO_PERU}${celular}?text=${encodeURIComponent(mensaje)}`;
}
