// =========================================================
// Pulso Training · Plantillas de WhatsApp para asesores
// Modelo: qué es una plantilla
// C16 · `export`: este archivo COMPARTE la clase; state.js la trae con import
// =========================================================

export class Template {
  constructor(titulo, mensaje, hashtags) {
    // Lab 14 · id único: lo necesitan editar y eliminar para saber CUÁL plantilla es.
    // Date.now() + un número al azar evita que dos plantillas creadas en el mismo milisegundo choquen.
    this.id = Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
    this.titulo = titulo;       // "Bienvenida a un curso"
    this.mensaje = mensaje;     // "Hola {nombre}, gracias por tu interés en {curso}…"
    this.hashtags = hashtags;   // ["#bienvenida", "#ventas"] (ya normalizados)
    this.fecha = new Date();    // ← guarda el momento exacto de creación
  }
}
