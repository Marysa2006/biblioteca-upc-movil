import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { HelperText, Icon, Menu, Text, TouchableRipple } from 'react-native-paper';

import { colores, espacio, fuentes, radio } from '@/theme';
import {
  categoriasDeLista,
  NOMBRE_CATEGORIA_MOTIVO,
  type CategoriaMotivo,
  type ListaMotivo,
} from '@/utils/motivos';

type Props = {
  lista: ListaMotivo;
  valor: CategoriaMotivo | null;
  onCambiar: (categoria: CategoriaMotivo) => void;
  error?: string;
  deshabilitado?: boolean;
};

/**
 * Estado de la categoría en los diálogos de motivo (Backend 2.4.0, #337). Sin `lista`, la acción
 * no pide categoría: `campo` es null y `validar()` siempre pasa.
 * `validar()` va en el botón de confirmar, junto con handleSubmit, para mostrar todos los errores
 * a la vez; el error de la categoría desaparece en cuanto se elige una.
 */
export function useCategoriaMotivo(lista?: ListaMotivo) {
  const [valor, setValor] = useState<CategoriaMotivo | null>(null);
  const [intento, setIntento] = useState(false);
  const falta = lista != null && valor == null;

  return {
    campo: lista
      ? {
          lista,
          valor,
          onCambiar: setValor,
          error: intento && falta ? 'Elige la categoría del motivo.' : undefined,
        }
      : null,
    validar(): { valida: boolean; categoria?: CategoriaMotivo } {
      setIntento(true);
      return { valida: !falta, categoria: lista ? (valor ?? undefined) : undefined };
    },
  };
}

export function CampoCategoriaMotivo({ lista, valor, onCambiar, error, deshabilitado }: Props) {
  const [abierto, setAbierto] = useState(false);
  const [ancho, setAncho] = useState(0);
  const nombre = valor ? NOMBRE_CATEGORIA_MOTIVO[valor] : 'Sin elegir';

  return (
    <View onLayout={({ nativeEvent }) => setAncho(nativeEvent.layout.width)}>
      <Menu
        visible={abierto && !deshabilitado}
        onDismiss={() => setAbierto(false)}
        anchorPosition="bottom"
        overlayAccessibilityLabel="Cerrar categorías del motivo"
        keyboardShouldPersistTaps="handled"
        contentStyle={[estilos.menu, { width: ancho }]}
        anchor={
          <TouchableRipple
            onPress={() => setAbierto(true)}
            disabled={deshabilitado}
            style={[estilos.campo, error && estilos.campoError]}
            accessibilityRole="button"
            accessibilityLabel={`Categoría del motivo: ${nombre}`}
            accessibilityState={{ disabled: deshabilitado, expanded: abierto && !deshabilitado }}
          >
            <View style={estilos.contenido}>
              <View style={estilos.textos}>
                <Text variant="labelMedium" style={estilos.etiqueta}>
                  Categoría del motivo
                </Text>
                <Text variant="bodyLarge" style={valor ? estilos.valor : estilos.etiqueta}>
                  {valor ? nombre : 'Toca para elegir'}
                </Text>
              </View>
              <Icon source="chevron-down" size={24} color={colores.textoSecundario} />
            </View>
          </TouchableRipple>
        }
      >
        {categoriasDeLista(lista).map((categoria) => (
          <TouchableRipple
            key={categoria}
            accessibilityRole="menuitem"
            accessibilityState={{ selected: categoria === valor }}
            onPress={() => {
              setAbierto(false);
              onCambiar(categoria);
            }}
          >
            <View style={estilos.opcion}>
              <Text variant="bodyMedium" style={[estilos.textos, estilos.valor]}>
                {NOMBRE_CATEGORIA_MOTIVO[categoria]}
              </Text>
              {categoria === valor ? (
                <Icon source="check" size={20} color={colores.primario} />
              ) : null}
            </View>
          </TouchableRipple>
        ))}
      </Menu>
      {error ? (
        <HelperText type="error" accessibilityLiveRegion="polite">
          {error}
        </HelperText>
      ) : null}
    </View>
  );
}

const estilos = StyleSheet.create({
  campo: {
    borderWidth: 1,
    borderColor: colores.bordeFuerte,
    borderRadius: radio.boton,
    backgroundColor: colores.superficie,
  },
  campoError: { borderColor: colores.error, borderWidth: 2 },
  contenido: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: espacio.m,
    minHeight: 56,
    paddingHorizontal: espacio.m,
    paddingVertical: espacio.s,
  },
  textos: { flex: 1 },
  etiqueta: { color: colores.textoSecundario, fontFamily: fuentes.regular },
  valor: { color: colores.texto, fontFamily: fuentes.regular },
  menu: { backgroundColor: colores.superficie },
  opcion: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: espacio.s,
    minHeight: 44,
    paddingHorizontal: espacio.m,
    paddingVertical: espacio.s,
  },
});
