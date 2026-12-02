export const CATEGORIAS_RECHAZO = [
  'NOT_AVAILABLE',
  'NOT_ACADEMIC',
  'OUTSIDE_HOURS',
  'REQUIREMENTS_NOT_MET',
  'OVER_CAPACITY',
  'INSTITUTIONAL_BLOCK',
  'OTHER',
] as const;

export const CATEGORIAS_CANCELACION = [...CATEGORIAS_RECHAZO, 'CANCELLED_BY_USER'] as const;

export const CATEGORIAS_CANCELACION_TABLET = [...CATEGORIAS_CANCELACION, 'NOT_PICKED_UP'] as const;

export type CategoriaMotivo = (typeof CATEGORIAS_CANCELACION_TABLET)[number];

export const NOMBRE_CATEGORIA_MOTIVO: Record<CategoriaMotivo, string> = {
  NOT_AVAILABLE: 'Sin disponibilidad',
  NOT_ACADEMIC: 'No corresponde a un proceso académico',
  OUTSIDE_HOURS: 'Fuera del horario de atención',
  REQUIREMENTS_NOT_MET: 'No cumple requisitos o condiciones de uso',
  OVER_CAPACITY: 'Supera la capacidad del espacio',
  INSTITUTIONAL_BLOCK: 'Bloqueo por actividad institucional',
  OTHER: 'Otro motivo',
  CANCELLED_BY_USER: 'Cancelada por el usuario (pidió cancelar por teléfono o en persona)',
  NOT_PICKED_UP: 'No se recogió a tiempo',
};

export type ListaMotivo = 'rechazo' | 'cancelacion' | 'cancelacionTablet';

export function categoriasDeLista(lista: ListaMotivo): readonly CategoriaMotivo[] {
  return {
    rechazo: CATEGORIAS_RECHAZO,
    cancelacion: CATEGORIAS_CANCELACION,
    cancelacionTablet: CATEGORIAS_CANCELACION_TABLET,
  }[lista];
}

export function motivoParaHistorial(motivo: string, categoria?: CategoriaMotivo): string {
  return categoria ? `${NOMBRE_CATEGORIA_MOTIVO[categoria]} · ${motivo}` : motivo;
}
