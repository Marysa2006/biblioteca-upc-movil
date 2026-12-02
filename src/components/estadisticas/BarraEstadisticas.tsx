/**
 * Barra de Estadísticas (#307), arriba de todas las pestañas:
 * - «Filtros» abre el panel (FiltrosIndicadores) y dice cuántos filtros hay activos.
 * - «Exportar» ofrece los reportes XLSX, PDF y CSV con los filtros de la pantalla, y abre un
 *   diálogo con fechas propias para descargar el ZIP de Power BI (#338).
 * - Debajo, los filtros activos con ✕, aunque el panel esté cerrado.
 * El resultado de exportar se avisa en un Snackbar, como en el resto de la app.
 * Los filtros los guarda la pantalla; la barra solo los muestra y los cambia.
 */
import { useEffect, useState } from 'react';
import { AccessibilityInfo, Platform, StyleSheet, View } from 'react-native';
import { Button, Chip, Menu, Portal, Snackbar } from 'react-native-paper';

import { FiltrosIndicadores } from '@/components/estadisticas/FiltrosIndicadores';
import { DialogoPowerBi } from '@/components/estadisticas/DialogoPowerBi';
import { usaApi } from '@/api/cliente';
import { servicioEstadistico } from '@/api/backend/estadisticas';
import {
  useExportarEstadisticas,
  useExportarPdf,
  useExportarPowerBi,
  useExportarXlsx,
  useIndicadores,
  useRegistrosUso,
} from '@/hooks/useEstadisticas';
import { AvisoConexionLenta } from '@/components/ui';
import { mensajeErrorGuardar, mensajeErrorPowerBi } from '@/utils/errores';
import { colores, espacio, fuentes } from '@/theme';
import type { FiltrosEstadisticas } from '@/types';
import {
  CAMPOS_FILTRO,
  filtrosActivos,
  opcionesFiltros,
  textoOperaciones,
} from '@/utils/filtrosEstadisticas';

/** Como en las demás pantallas con Snackbar. */
const DURACION_AVISO_MS = 4000;

type Props = {
  filtros: FiltrosEstadisticas;
  onCambiar: (filtros: FiltrosEstadisticas) => void;
};

export function BarraEstadisticas({ filtros, onCambiar }: Props) {
  const [abierto, setAbierto] = useState(false);
  const [menu, setMenu] = useState(false);
  const [powerBiAbierto, setPowerBiAbierto] = useState(false);
  const [aviso, setAviso] = useState<string | null>(null);

  // Las opciones de cada lista salen del periodo (solo desde y hasta): así cada opción dice
  // cuántas operaciones tiene. Los registros y los indicadores usan todos los filtros.
  const periodo = useRegistrosUso({ desde: filtros.desde, hasta: filtros.hasta });
  const conApi = usaApi('estadisticas');
  const resumenPeriodo = useIndicadores(
    { desde: filtros.desde, hasta: filtros.hasta },
    conApi && abierto,
  );
  const registros = useRegistrosUso(filtros);
  const indicadores = useIndicadores(filtros);
  const exportar = useExportarEstadisticas();
  const exportarPdf = useExportarPdf();
  const exportarXlsx = useExportarXlsx();
  const exportarPowerBi = useExportarPowerBi();
  const exportando =
    exportar.isPending ||
    exportarPdf.isPending ||
    exportarXlsx.isPending ||
    exportarPowerBi.isPending;
  const activos = filtrosActivos(filtros);
  const total = (conApi ? indicadores.data?.total : registros.data?.length) ?? 0;
  const sinDatos = total === 0;
  const opciones = opcionesFiltros(periodo.data ?? [], filtros);
  const resumen = resumenPeriodo.data;
  if (conApi && resumen) {
    for (const [campo, filas] of [
      ['servicio', resumen.porServicio],
      ['programa', resumen.porPrograma],
      ['facultad', resumen.porFacultad],
      ['sede', resumen.porSede],
    ] as const) {
      opciones[campo] = [
        { valor: 'todos', etiqueta: 'Todos', cantidad: resumen.total },
        ...filas.flatMap((fila) => {
          const valor = campo === 'servicio' ? servicioEstadistico(fila.etiqueta) : fila.etiqueta;
          return valor ? [{ ...fila, valor }] : [];
        }),
      ];
    }
  }

  // El Snackbar ya trae accessibilityLiveRegion (Android); en iOS el aviso se anuncia aquí.
  useEffect(() => {
    if (Platform.OS === 'ios' && aviso) {
      AccessibilityInfo.announceForAccessibility(aviso);
    }
  }, [aviso]);

  const cambiar = (nuevos: FiltrosEstadisticas) => {
    onCambiar(nuevos);
    exportar.reset();
    exportarPdf.reset();
  };

  const alExportarExcel = () => {
    setMenu(false);
    const lista = registros.data;
    const datos = indicadores.data;
    if (!datos || (!conApi && !lista)) return;
    exportarPdf.reset();
    exportar.mutate(
      { registros: lista ?? [], filtros, indicadores: datos },
      {
        onSuccess: ({ archivo, compartido }) =>
          setAviso(
            compartido
              ? `Se exportaron ${textoOperaciones(total)} en ${archivo}.`
              : `El celular no permite compartir: el archivo ${archivo} quedó guardado en la app.`,
          ),
        onError: (error) => setAviso(mensajeErrorGuardar(error)),
      },
    );
  };

  const alExportarXlsx = () => {
    setMenu(false);
    exportarXlsx.mutate(filtros, {
      onSuccess: ({ archivo, compartido }) =>
        setAviso(compartido ? 'Se exportó ' + archivo : 'El archivo quedó guardado en la app.'),
      onError: (error) => setAviso(mensajeErrorGuardar(error)),
    });
  };

  const alExportarPdf = () => {
    setMenu(false);
    const datos = indicadores.data;
    if (!datos) return;
    exportar.reset();
    exportarPdf.mutate(
      { indicadores: datos, filtros },
      {
        onSuccess: (resultado) =>
          setAviso(
            'impresion' in resultado && resultado.impresion
              ? 'Se abrió el diálogo para guardar el PDF.'
              : resultado.compartido
                ? `Se exportó el PDF con ${textoOperaciones(datos.total)} y los filtros aplicados.`
                : 'El celular no permite compartir: el PDF quedó generado en la app.',
          ),
        onError: (error) => setAviso(mensajeErrorGuardar(error)),
      },
    );
  };

  const abrirPowerBi = () => {
    setMenu(false);
    if (!conApi) {
      setAviso('La exportación a Power BI solo funciona con la app conectada al servidor.');
      return;
    }
    exportarPowerBi.reset();
    setPowerBiAbierto(true);
  };

  return (
    <View style={estilos.barra}>
      <View style={estilos.botones}>
        <Button
          mode={abierto ? 'contained' : 'contained-tonal'}
          icon={abierto ? 'chevron-up' : 'filter-variant'}
          onPress={() => setAbierto((actual) => !actual)}
          contentStyle={estilos.contenidoBoton}
          labelStyle={estilos.textoBoton}
          accessibilityLabel={
            activos.length > 0
              ? `Filtros, ${activos.length} activos`
              : 'Filtros, sin filtros: todas las operaciones'
          }
          accessibilityState={{ expanded: abierto }}
        >
          {exportando ? <AvisoConexionLenta /> : null}

          {activos.length > 0 ? `Filtros (${activos.length})` : 'Filtros'}
        </Button>
        <Menu
          visible={menu}
          onDismiss={() => setMenu(false)}
          anchor={
            <Button
              mode="outlined"
              icon="tray-arrow-down"
              onPress={() => setMenu(true)}
              loading={exportando}
              disabled={exportando}
              contentStyle={estilos.contenidoBoton}
              labelStyle={estilos.textoBoton}
              accessibilityLabel="Elegir formato de exportación"
            >
              Exportar
            </Button>
          }
          anchorPosition="bottom"
          contentStyle={estilos.menu}
        >
          {conApi ? (
            <Menu.Item
              leadingIcon="microsoft-excel"
              title="Excel (XLSX)"
              disabled={sinDatos}
              onPress={alExportarXlsx}
            />
          ) : null}
          <Menu.Item
            leadingIcon="file-pdf-box"
            title="PDF con los indicadores"
            disabled={sinDatos}
            onPress={alExportarPdf}
            accessibilityLabel="Exportar los indicadores en PDF, con los filtros aplicados"
          />
          <Menu.Item
            leadingIcon="file-delimited-outline"
            title="CSV"
            disabled={sinDatos}
            onPress={alExportarExcel}
          />
          <Menu.Item
            leadingIcon="microsoft"
            title="Power BI (ZIP)…"
            onPress={abrirPowerBi}
            accessibilityLabel="Exportar a Power BI: abre las opciones de fechas"
          />
        </Menu>
      </View>

      <DialogoPowerBi
        visible={powerBiAbierto}
        guardando={exportarPowerBi.isPending}
        mensajeError={exportarPowerBi.error ? mensajeErrorPowerBi(exportarPowerBi.error) : null}
        onCerrar={() => setPowerBiAbierto(false)}
        onExportar={(rango) =>
          exportarPowerBi.mutate(rango, {
            onSuccess: ({ archivo, compartido }) => {
              setPowerBiAbierto(false);
              setAviso(
                compartido
                  ? `Se exportó ${archivo}.`
                  : `El celular no permite compartir: el archivo ${archivo} quedó guardado en la app.`,
              );
            },
          })
        }
      />

      {activos.length > 0 ? (
        <View style={estilos.activos}>
          {activos.map((activo) => (
            <Chip
              key={activo.clave}
              onClose={() => cambiar({ ...filtros, ...activo.quitar })}
              closeIcon="close"
              style={estilos.chip}
              textStyle={estilos.textoChip}
              accessibilityLabel={activo.texto}
              closeIconAccessibilityLabel={`Quitar el filtro ${activo.texto}`}
            >
              {activo.texto}
            </Chip>
          ))}
        </View>
      ) : null}

      {abierto ? (
        <FiltrosIndicadores
          filtros={filtros}
          onCambiar={cambiar}
          opciones={opciones}
          campos={
            conApi
              ? CAMPOS_FILTRO.filter((campo) => campo !== 'tipoUsuario' && campo !== 'periodo')
              : CAMPOS_FILTRO
          }
        />
      ) : null}

      <Portal>
        <Snackbar
          visible={aviso != null}
          onDismiss={() => setAviso(null)}
          duration={DURACION_AVISO_MS}
        >
          {aviso ?? ''}
        </Snackbar>
      </Portal>
    </View>
  );
}

const estilos = StyleSheet.create({
  barra: { gap: espacio.s },
  // Con letra grande, «Exportar» pasa debajo de «Filtros» en vez de cortarse.
  botones: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    gap: espacio.s,
  },
  contenidoBoton: { paddingVertical: espacio.xs },
  textoBoton: { fontFamily: fuentes.seminegrita },
  menu: { backgroundColor: colores.superficie },
  activos: { flexDirection: 'row', flexWrap: 'wrap', gap: espacio.s },
  chip: { backgroundColor: colores.primarioSuave },
  textoChip: { color: colores.primarioOscuro, fontFamily: fuentes.seminegrita },
});
