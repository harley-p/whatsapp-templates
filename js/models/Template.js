// =========================================================
// Pulso Training · Plantillas de WhatsApp para asesores
// HU1 · Modelo: qué es una plantilla
// =========================================================

class Template {
  constructor(titulo, mensaje, hashtags) {
    this.titulo = titulo;       // "Bienvenida a un curso"
    this.mensaje = mensaje;     // "Hola {nombre}, gracias por tu interés en {curso}…"
    this.hashtags = hashtags;   // ["#bienvenida", "#ventas"] (ya normalizados)
    this.fecha = new Date();    // ← guarda el momento exacto de creación
  }
}
