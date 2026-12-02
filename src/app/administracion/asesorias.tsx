/**
 * Asesorías y jornadas (HU-13): la administración gestiona los temas de asesoría y las
 * jornadas de cada facilitador. Pantalla apilada que se abre desde Gestión → Portal, como
 * Contenidos y Parámetros.
 *
 * - Jornadas: crear y editar en /administracion/jornada; al guardar se generan las franjas.
 * - Temas: crear y editar en /administracion/tema, y activar o desactivar desde la tarjeta.
 * "Nueva jornada" o "Nuevo tema" es el botón flotante, según la pestaña; se encoge al deslizar.
 *
 * Versión 1.1 (#250): las asesorías ya no se ofrecen por jornadas (la persona pide fecha y hora y
 * el personal confirma), así que Jornadas se oculta y la pantalla queda como "Temas de asesoría".
 * El código de las jornadas se queda: basta con poner MOSTRAR_JORNADAS en true si vuelven.
 * Patrón de datos: hooks de src/hooks/useAsesorias.ts y useUsuarios.ts → src/api → mock o API.
 */
import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { AccessibilityInfo, Platform, StyleSheet, View } from 'react-native';
import { Portal, SegmentedButtons, Snackbar } from 'react-native-paper';

import { TarjetaJornada } from '@/components/asesorias/TarjetaJornada';
import { TarjetaTema } from '@/components/asesorias/TarjetaTema';
import { SinPermiso } from '@/components/personal/SinPermiso';
import { DialogoMotivoAccion } from '@/components/reservas/DialogoMotivo';
import {
  BotonFlotante,
  EncabezadoApilado,
  EstadoCarga,
  EstadoError,
  EstadoVacio,
  Pantalla,
} from '@/components/ui';
import { useEliminarTema, useGuardarTema, useJornadas, useTemas } from '@/hooks/useAsesorias';
import { useRol } from '@/hooks/useRol';
import { useFacilitadores } from '@/hooks/useUsuarios';
import { espacio } from '@/theme';
import type { Jornada, TemaAsesoria } from '@/types';
import { mensajeErrorGuardar } from '@/utils/errores';

type Seccion = 'jornadas' | 'temas';

/** Las jornadas se ocultan desde la versión 1.1 (#250); el código sigue por si vuelven. */
const MOSTRAR_JORNADAS: boolean = false;

const TITULO = MOSTRAR_JORNADAS ? 'Asesorías y jornadas' : 'Temas de asesoría';

/** Tiempo que se ve el aviso de cada acción. */
const DURACION_AVISO_MS = 4000;

export default function Asesorias() {
  const { tienePermiso } = useRol();

  return (
    <>
      <EncabezadoApilado titulo={TITULO} />
      {tienePermiso('asesorias') ? (
        <GestionAsesorias />
      ) : (
        <Pantalla titulo={TITULO} conEncabezado>
          <SinPermiso />
        </Pantalla>
      )}
    </>
  );
}

function GestionAsesorias() {
  // Al volver de un formulario, la pantalla sigue montada y conserva la sección elegida.
  const [seccion, setSeccion] = useState<Seccion>(MOSTRAR_JORNADAS ? 'jornadas' : 'temas');
  const [aviso, setAviso] = useState<string | null>(null);
  const [porEliminar, setPorEliminar] = useState<TemaAsesoria | null>(null);
  const eliminar = useEliminarTema();

  const temas = useTemas();
  const jornadas = useJornadas();
  const { tienePermiso } = useRol();
  const consultarFacilitadores = seccion === 'jornadas' && tienePermiso('roles');
  const usuarios = useFacilitadores(consultarFacilitadores);
  const recargando = temas.isRefetching || jornadas.isRefetching || (consultarFacilitadores && usuarios.isRefetching);

  // El Snackbar ya trae accessibilityLiveRegion (Android); en iOS el aviso se anuncia aquí.
  useEffect(() => {
    if (Platform.OS === 'ios' && aviso) {
      AccessibilityInfo.announceForAccessibility(aviso);
    }
  }, [aviso]);

  const recargar = () => {
    temas.refetch();
    jornadas.refetch();
    if (consultarFacilitadores) usuarios.refetch();
  };

  let contenido;
  if (temas.isPending || jornadas.isPending || (consultarFacilitadores && usuarios.isPending)) {
    contenido = <EstadoCarga mensaje="Cargando asesorías…" />;
  } else if (temas.isError || jornadas.isError || (consultarFacilitadores && usuarios.isError)) {
    contenido = <EstadoError mensaje="No pudimos cargar los temas y las jornadas." onReintentar={recargar} />;
  } else if (seccion === 'jornadas') {
    const nombreUsuario = new Map((consultarFacilitadores ? usuarios.data ?? [] : []).map((u) => [u.id, u.nombre]));
    contenido = (
      <SeccionJornadas
        jornadas={jornadas.data}
        temas={temas.data}
        nombreFacilitador={(id) => nombreUsuario.get(id) ?? 'Facilitador sin nombre'}
      />
    );
  } else {
    contenido = (
      <SeccionTemas
        temas={temas.data}
        jornadas={jornadas.data}
        onAviso={setAviso}
        onEliminar={(tema) => {
          eliminar.reset();
          setPorEliminar(tema);
        }}
      />
    );
  }

  return (
    <Pantalla
      titulo={TITULO}
      subtitulo={
        MOSTRAR_JORNADAS
          ? 'Temas de asesoría y horarios de atención de cada facilitador.'
          : 'Los temas en los que la comunidad puede pedir una asesoría.'
      }
      conEncabezado
      flotante={(desplazada: boolean) =>
        seccion === 'jornadas' ? (
          <BotonFlotante
            icono="plus"
            texto="Nueva jornada"
            onPress={() => router.push('/administracion/jornada')}
            extendido={!desplazada}
          />
        ) : (
          <BotonFlotante
            icono="plus"
            texto="Nuevo tema"
            onPress={() => router.push('/administracion/tema')}
            extendido={!desplazada}
          />
        )
      }
      recarga={{ recargando, onRecargar: recargar }}
    >
      {MOSTRAR_JORNADAS ? (
        <SegmentedButtons
          value={seccion}
          onValueChange={(valor) => setSeccion(valor as Seccion)}
          buttons={[
            { value: 'jornadas', label: 'Jornadas', icon: 'calendar-clock-outline' },
            { value: 'temas', label: 'Temas', icon: 'school-outline' },
          ]}
        />
      ) : null}
      {contenido}

      <DialogoMotivoAccion
        accion={
          porEliminar
            ? {
                id: porEliminar.id,
                titulo: 'Eliminar tema',
                boton: 'Eliminar tema',
                detalle: `Se eliminará ${porEliminar.nombre}. No se puede deshacer.`,
              }
            : null
        }
        guardando={eliminar.isPending}
        mensajeError={eliminar.error ? mensajeErrorGuardar(eliminar.error) : null}
        onConfirmar={(motivo) => {
          if (!porEliminar) return;
          eliminar.mutate(
            { id: porEliminar.id, motivo },
            {
              onSuccess: () => {
                setPorEliminar(null);
                setAviso(`${porEliminar.nombre} se eliminó.`);
              },
            },
          );
        }}
        onCerrar={() => setPorEliminar(null)}
      />

      <Portal>
        <Snackbar visible={aviso != null} onDismiss={() => setAviso(null)} duration={DURACION_AVISO_MS}>
          {aviso}
        </Snackbar>
      </Portal>
    </Pantalla>
  );
}

type PropsJornadas = {
  jornadas: Jornada[];
  temas: TemaAsesoria[];
  nombreFacilitador: (id: string) => string;
};

/** Activas primero; dentro de cada grupo, por tema y hora de inicio. */
function ordenarJornadas(lista: Jornada[], temas: TemaAsesoria[]): Jornada[] {
  const nombreTema = (id: string) => temas.find((t) => t.id === id)?.nombre ?? '';
  return [...lista].sort(
    (a, b) =>
      Number(b.activa) - Number(a.activa) ||
      nombreTema(a.temaId).localeCompare(nombreTema(b.temaId), 'es') ||
      a.horaInicio.localeCompare(b.horaInicio),
  );
}

function SeccionJornadas({ jornadas, temas, nombreFacilitador }: PropsJornadas) {
  return (
    <View style={estilos.seccion}>
      {jornadas.length === 0 ? (
        <EstadoVacio mensaje="Todavía no hay jornadas. Crea la primera para generar franjas." />
      ) : (
        ordenarJornadas(jornadas, temas).map((jornada) => (
          <TarjetaJornada
            key={jornada.id}
            jornada={jornada}
            tema={temas.find((t) => t.id === jornada.temaId)?.nombre ?? 'Tema sin nombre'}
            facilitador={nombreFacilitador(jornada.facilitadorId)}
            onEditar={() =>
              router.push({ pathname: '/administracion/jornada', params: { id: jornada.id } })
            }
          />
        ))
      )}
    </View>
  );
}

type PropsTemas = {
  temas: TemaAsesoria[];
  jornadas: Jornada[];
  onAviso: (mensaje: string) => void;
  onEliminar: (tema: TemaAsesoria) => void;
};

function SeccionTemas({ temas, jornadas, onAviso, onEliminar }: PropsTemas) {
  const guardar = useGuardarTema();

  const alternar = (tema: TemaAsesoria) => {
    const activo = !tema.activo;
    guardar.mutate(
      { ...tema, activo },
      {
        onSuccess: () =>
          onAviso(
            activo
              ? `${tema.nombre} ya se ofrece para agendar.`
              : `${tema.nombre} ya no se ofrece para agendar.`,
          ),
        onError: () => onAviso(`No se pudo cambiar el estado de ${tema.nombre}.`),
      },
    );
  };

  const ordenados = [...temas].sort(
    (a, b) => Number(b.activo) - Number(a.activo) || a.nombre.localeCompare(b.nombre, 'es'),
  );

  return (
    <View style={estilos.seccion}>
      {ordenados.length === 0 ? (
        <EstadoVacio mensaje="Todavía no hay temas. Crea el primero." />
      ) : (
        ordenados.map((tema) => (
          <TarjetaTema
            key={tema.id}
            tema={tema}
            jornadas={jornadas.filter((j) => j.temaId === tema.id).length}
            cambiando={guardar.isPending && guardar.variables?.id === tema.id}
            onEditar={() => router.push({ pathname: '/administracion/tema', params: { id: tema.id } })}
            onCambiarEstado={() => alternar(tema)}
            onEliminar={() => onEliminar(tema)}
          />
        ))
      )}
    </View>
  );
}

const estilos = StyleSheet.create({
  seccion: { gap: espacio.s },
});
