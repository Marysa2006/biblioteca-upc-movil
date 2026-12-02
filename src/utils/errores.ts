/**
 * Mensajes de error para mostrar en pantalla. Funciones puras, sin hooks.
 * Las pantallas no importan de src/api: se lee el código del error (ErrorApi.estado) sin la clase.
 */

/** Mensaje para un error al guardar, según el estado de la respuesta. */
export function mensajeErrorGuardar(error: Error): string {
  if ('estado' in error && typeof error.estado === 'number') {
    const { estado, message } = error;
    if (estado === 0 || estado === 400 || estado === 404 || estado === 409) return message;
    if (estado === 403) {
      // El cliente genera este texto cuando el servidor no entrega un detalle.
      return message.trim() && !message.startsWith('La API respondió 403 en ')
        ? message
        : 'No tienes permiso para hacer este cambio.';
    }
    if (estado === 413) {
      return 'El archivo es demasiado grande para el servidor. Prueba con una foto más liviana.';
    }
    if (estado >= 500) return 'La biblioteca tuvo un problema al guardar. Inténtalo más tarde.';
  }
  return 'No pudimos guardar los cambios. Revisa tu conexión e inténtalo de nuevo.';
}

export function mensajeErrorPowerBi(error: Error): string {
  if ('estado' in error && (error.estado === 400 || error.estado === 403 || error.estado === 503)) {
    const { estado, message } = error;
    const texto = message.trim();
    if (texto && !texto.startsWith(`La API respondió ${estado} en `)) return message;
    if (estado === 503) return 'La exportación a Power BI no está configurada en el servidor.';
  }
  return mensajeErrorGuardar(error);
}
