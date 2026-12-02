/**
 * Exportar a Power BI (#338, Backend 2.4.0): Desde y Hasta opcionales y propias (no usa los
 * filtros de la pantalla, porque el Backend filtra por la fecha de la solicitud). Las fechas
 * empiezan vacías cada vez que se abre. El error se muestra adentro y el diálogo sigue abierto.
 * No descarga: la barra llama a useExportarPowerBi() con onExportar.
 * Va en un Portal, fuera del QueryClientProvider: recibe todo por props (regla 13).
 */
import { useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { Button, Dialog, Portal, Text } from 'react-native-paper';

import { SelectorFecha } from '@/components/espacios/SelectorFecha';
import { AvisoError } from '@/components/ui';
import { colores, espacio, fuentes } from '@/theme';
import { sumarMeses } from '@/utils/calendario';
import { MESES_ATRAS, motivoFechaDesde, motivoFechaHasta } from '@/utils/estadisticas';
import { fechaLegible, hoyISO } from '@/utils/fechas';

type Rango = { desde?: string; hasta?: string };

type Props = {
  visible: boolean;
  guardando: boolean;
  mensajeError: string | null;
  onExportar: (rango: Rango) => void;
  onCerrar: () => void;
};

export function DialogoPowerBi({ visible, ...props }: Props) {
  return (
    <Portal>
      <Dialog
        visible={visible}
        onDismiss={props.guardando ? undefined : props.onCerrar}
        style={estilos.dialogo}
      >
        <Formulario key={String(visible)} {...props} />
      </Dialog>
    </Portal>
  );
}

function Formulario({ guardando, mensajeError, onExportar, onCerrar }: Omit<Props, 'visible'>) {
  const [rango, setRango] = useState<Rango>({});
  const hoy = hoyISO();
  const mesMinimo = sumarMeses(hoy, -MESES_ATRAS);

  return (
    <View style={estilos.formulario}>
      <Dialog.Title style={estilos.titulo}>Exportar a Power BI</Dialog.Title>
      <Dialog.ScrollArea style={estilos.area}>
        <ScrollView contentContainerStyle={estilos.contenido}>
          <Text variant="bodyMedium" style={estilos.nota}>
            Descarga un ZIP con 12 archivos CSV para el tablero de Power BI. Las fechas filtran por
            el día en que se hizo la solicitud, no por el día del servicio, así que los totales
            pueden no coincidir con esta pantalla. Sin fechas, incluye todo hasta hoy.
          </Text>
          <SelectorFecha
            etiqueta="Desde"
            valor={rango.desde ?? ''}
            onCambiar={(fecha) => setRango((actual) => ({ ...actual, desde: fecha || undefined }))}
            motivoNoElegible={(fecha) => motivoFechaDesde(fecha, hoy, rango.hasta)}
            mesMinimo={mesMinimo}
            mesMaximo={hoy}
            mesInicial={rango.hasta ?? hoy}
            permiteQuitar
            deshabilitado={guardando}
          />
          <SelectorFecha
            etiqueta="Hasta"
            valor={rango.hasta ?? ''}
            onCambiar={(fecha) => setRango((actual) => ({ ...actual, hasta: fecha || undefined }))}
            motivoNoElegible={(fecha) => motivoFechaHasta(fecha, hoy, rango.desde)}
            mesMinimo={mesMinimo}
            mesMaximo={hoy}
            mesInicial={rango.desde ?? hoy}
            permiteQuitar
            deshabilitado={guardando}
          />
          {mensajeError ? <AvisoError mensaje={mensajeError} /> : null}
        </ScrollView>
      </Dialog.ScrollArea>
      <Dialog.Actions style={estilos.acciones}>
        <Button
          onPress={onCerrar}
          disabled={guardando}
          contentStyle={estilos.contenidoBoton}
          accessibilityRole="button"
          accessibilityLabel="Volver sin exportar"
        >
          Volver
        </Button>
        <Button
          mode="contained"
          onPress={() => onExportar(rango)}
          loading={guardando}
          disabled={guardando}
          contentStyle={estilos.contenidoBoton}
          accessibilityRole="button"
          accessibilityLabel={
            rango.desde || rango.hasta
              ? `Descargar el ZIP de Power BI${rango.desde ? ` desde ${fechaLegible(rango.desde)}` : ''}${rango.hasta ? ` hasta ${fechaLegible(rango.hasta)}` : ''}`
              : 'Descargar el ZIP de Power BI con todo hasta hoy'
          }
        >
          Descargar ZIP
        </Button>
      </Dialog.Actions>
    </View>
  );
}

const estilos = StyleSheet.create({
  dialogo: { backgroundColor: colores.superficie },
  formulario: { flexShrink: 1 },
  titulo: { color: colores.texto, fontFamily: fuentes.negrita },
  area: { paddingHorizontal: 0 },
  contenido: { gap: espacio.s, paddingHorizontal: espacio.l, paddingVertical: espacio.s },
  nota: { color: colores.textoSecundario },
  acciones: { flexWrap: 'wrap', gap: espacio.s },
  contenidoBoton: { paddingVertical: espacio.xs },
});
