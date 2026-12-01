import { File } from 'expo-file-system';
import { Platform } from 'react-native';

import { ErrorApi } from '../cliente';

const ERROR_FOTO = 'No se pudo leer la foto. Elígela de nuevo.';
const ERROR_ARCHIVO = 'No se pudo leer el archivo. Elígelo de nuevo.';

export async function archivoParaSubir(uri: string, nombre: string, tipo: string): Promise<Blob> {
  const mensaje = tipo === 'application/pdf' ? ERROR_ARCHIVO : ERROR_FOTO;
  try {
    if (Platform.OS === 'web') {
      const respuesta = await fetch(uri);
      if (!respuesta.ok) throw new ErrorApi(400, mensaje);
      const blob = await respuesta.blob();
      return blob.type === tipo ? blob : blob.slice(0, blob.size, tipo);
    }

    const archivo = new File(uri);
    if (!archivo.exists || archivo.size === 0) throw new ErrorApi(400, mensaje);
    const leer = archivo.bytes.bind(archivo);
    // expo/fetch toma los encabezados de la parte y lee sus bytes al serializar el FormData.
    return Object.defineProperties(archivo, {
      name: { value: nombre },
      type: { value: tipo },
      bytes: {
        value: async () => {
          try {
            return await leer();
          } catch {
            throw new ErrorApi(400, mensaje);
          }
        },
      },
    });
  } catch {
    throw new ErrorApi(400, mensaje);
  }
}
