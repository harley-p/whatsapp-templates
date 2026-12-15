// =========================================================
// Pulso Training · Plantillas de WhatsApp para asesores
// HU propia 2 · catalogo.js — los cursos reales de CETEMIN Training
//
// Responsabilidad: datos del catálogo + funciones puras (no toca el DOM).
// Mismos datos que el Catálogo de cursos del Módulo 3 (precio de lista y de preventa).
// =========================================================

export const CURSOS = [
  { nombre: "Fundamentos de QA/QC en minería", tipo: "Curso", horas: 48, precio: 950, preventa: 870 },
  { nombre: "Eficiencia y seguridad en procesos de voladura", tipo: "Curso", horas: 24, precio: 530, preventa: 470 },
  { nombre: "Train the Trainer", tipo: "Curso", horas: 36, precio: 1250, preventa: 1100 },
  { nombre: "Programa de actualización en cierre de minas y rehabilitación minera", tipo: "Programa", horas: 36, precio: 4000, preventa: 3000 }
];

// 1250 → "S/ 1,250"
export function formatearSoles(monto) {
  return `S/ ${monto.toLocaleString("es-PE")}`;
}

// Busca por nombre sin importar mayúsculas ni espacios de más.
// .find devuelve el curso o undefined si lo escrito no está en el catálogo.
export function buscarCurso(texto) {
  const buscado = texto.trim().toLowerCase();
  return CURSOS.find(curso => curso.nombre.toLowerCase() === buscado);
}

// Reemplaza las variables del curso. Si el curso no está en el catálogo,
// el texto queda igual y ui.js avisa qué variables faltaron.
export function aplicarDatosCurso(texto, curso) {
  if (!curso) return texto;
  return texto
    .replaceAll("{precio}", formatearSoles(curso.precio))
    .replaceAll("{preventa}", formatearSoles(curso.preventa))
    .replaceAll("{horas}", `${curso.horas} horas`);
}

// "Hola Ana, cuesta {precio}" → ["{precio}"]  (variables que quedaron sin reemplazar)
export function variablesPendientes(texto) {
  return texto.match(/\{\w+\}/g) ?? [];
}
