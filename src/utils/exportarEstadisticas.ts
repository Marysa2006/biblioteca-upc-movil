/**
 * Exportación de los registros de uso a un CSV (HU-26, CA2).
 * Arma el texto con `registrosACsv()` (puro) y lo guarda en el celular para compartirlo.
 * `expo-sharing` se importa solo aquí, como pide la guía, para que no pese en el resto.
 */
import { File, Paths } from 'expo-file-system';
import * as Sharing from 'expo-sharing';

import { contarLlamadaLenta, MS_CONEXION_LENTA } from '@/store/conexion';
import { hoyISO } from '@/utils/fechas';
import {
  agregarIndicadoresAlCsv,
  BOM_UTF8,
  nombreArchivoCsv,
  nombreDesdeContentDisposition,
  registrosACsv,
  SEPARADOR_CSV,
} from '@/utils/estadisticas';
import type { FiltrosEstadisticas, IndicadoresUso, RegistroUso } from '@/types';
import { descargarEstadisticas, descargarPowerBi } from '@/api/estadisticas';

async function guardarYCompartirCsv(datos: string) {
  const nombre = nombreArchivoCsv(hoyISO());
  const mimeType = 'text/csv';
  if (typeof document !== 'undefined' && typeof URL.createObjectURL === 'function') {
    const url = URL.createObjectURL(new Blob([datos], { type: mimeType + ';charset=utf-8' }));
    const enlace = document.createElement('a');
    enlace.href = url;
    enlace.download = nombre;
    enlace.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    return { archivo: nombre, compartido: true };
  }
  const archivo = new File(Paths.cache, nombre);
  archivo.create({ overwrite: true });
  archivo.writeSync(datos);
  const compartido = await Sharing.isAvailableAsync();
  if (compartido) {
    await Sharing.shareAsync(archivo.uri, {
      mimeType,
      dialogTitle: 'Compartir las estadísticas',
      UTI: 'public.comma-separated-values-text',
    });
  }
  return { archivo: nombre, compartido };
}

export async function exportarCsvBackend(
  filtros: FiltrosEstadisticas,
  indicadores: IndicadoresUso,
) {
  const respuesta = await descargarEstadisticas(filtros, 'csv');
  const csv = await leerDescarga(() => respuesta.text());
  const texto = csv.startsWith(BOM_UTF8) ? csv : BOM_UTF8 + csv;
  return guardarYCompartirCsv(agregarIndicadoresAlCsv(texto, indicadores, ','));
}

export function exportarRegistrosCsv(registros: RegistroUso[], indicadores: IndicadoresUso) {
  return guardarYCompartirCsv(
    agregarIndicadoresAlCsv(registrosACsv(registros), indicadores, SEPARADOR_CSV),
  );
}

async function leerDescarga<T>(leer: () => Promise<T>): Promise<T> {
  let lenta = false;
  const aviso = setTimeout(() => {
    lenta = true;
    contarLlamadaLenta(1);
  }, MS_CONEXION_LENTA);
  try {
    return await leer();
  } finally {
    clearTimeout(aviso);
    if (lenta) contarLlamadaLenta(-1);
  }
}

export async function exportarBinarioBackend(
  filtros: FiltrosEstadisticas,
  formato: 'xlsx' | 'pdf',
) {
  const respuesta = await descargarEstadisticas(filtros, formato);
  const buffer = await leerDescarga(() => respuesta.arrayBuffer());
  const archivo = 'estadisticas-' + hoyISO() + '.' + formato;
  const mimeType =
    formato === 'pdf'
      ? 'application/pdf'
      : 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet';
  return guardarYCompartirBinario(buffer, archivo, {
    mimeType,
    dialogTitle: 'Compartir estadísticas',
  });
}

export async function exportarPowerBi(rango: Parameters<typeof descargarPowerBi>[0]) {
  const respuesta = await descargarPowerBi(rango);
  const buffer = await leerDescarga(() => respuesta.arrayBuffer());
  // En web, CORS puede dejar Content-Disposition fuera de los encabezados visibles.
  const archivo =
    nombreDesdeContentDisposition(respuesta.headers.get('content-disposition')) ??
    `BiblioUPC_Exportacion_${hoyISO()}.zip`;
  return guardarYCompartirBinario(buffer, archivo, {
    mimeType: 'application/zip',
    UTI: 'public.zip-archive',
    dialogTitle: 'Compartir la exportación a Power BI',
  });
}

async function guardarYCompartirBinario(
  buffer: ArrayBuffer,
  archivo: string,
  opciones: { mimeType: string; dialogTitle: string; UTI?: string },
) {
  if (typeof document !== 'undefined') {
    const url = URL.createObjectURL(new Blob([buffer], { type: opciones.mimeType }));
    const enlace = document.createElement('a');
    enlace.href = url;
    enlace.download = archivo;
    enlace.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    return { archivo, compartido: true };
  }
  const destino = new File(Paths.cache, archivo);
  destino.create({ overwrite: true });
  destino.writeSync(new Uint8Array(buffer));
  const compartido = await Sharing.isAvailableAsync();
  if (compartido) await Sharing.shareAsync(destino.uri, opciones);
  return { archivo, compartido };
}
