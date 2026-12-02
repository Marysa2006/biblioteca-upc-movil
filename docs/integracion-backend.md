# Integración con el Backend

Qué tiene que existir del lado del servidor para apagar los datos de prueba (`USAR_MOCKS`), y qué
cambia en cada módulo. Lo pidió la reunión con la bibliotecóloga del 5 de noviembre de 2026, y lo
deja por escrito el **#228**. La versión de la 1.1, con lo que falta campo por campo, es el documento
**«App móvil y Backend: campos pendientes y archivos»**, que se le entrega al Backend: este archivo
sigue siendo el inventario de endpoints de la app y el plan para apagarlos.

**Estado de esta comparación:** el inventario de §2 se midió con `biblioteca-upc-movil` @ `develop`
(`48b91d8`, 23 de noviembre de 2026) contra el Backend **2.0.1** (`53d1350`, 111 rutas). El 24 de
noviembre el Backend publicó la **2.1.0** (`e8555ba`, en `main` y en `develop`, **125 rutas**), que
resuelve casi todo lo que faltaba: ver §2.1 y §3.

**Servidor de pruebas:** `https://backend-biblioteca-njx5.onrender.com/api/v1` (Swagger en
`/api/docs/`), con la 2.1.0 y HTTPS. Lo que se encontró al probarlo está en §5.

**La integración llega a las pruebas del APK.** Las fases 1 a 5 están integradas en
`chore/integracion-api-estadisticas`. El recorrido de aceptación está en §7.

---

## 1. Lo que hay que resolver antes de apagar los mocks

Estos puntos afectan a **todos** los módulos: mientras no estén, apagar `USAR_MOCKS` deja la app
vacía o rota.

| #   | Qué pasa                                                                                                                                                                                                                                                                             | Qué hace falta                                                                                            | Estado                                                              |
| --- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | --------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------- |
| 1   | **Ninguna ruta coincide.** El móvil usa español y sin prefijo (`/asesorias/citas/`), el Backend inglés con `/api/v1/` (`/api/v1/advisories/appointments/`)                                                                                                                           | Reescribir la rama sin mocks de cada función con la ruta del Backend y un adaptador en `src/api/backend/` | Por módulo (§4); el prefijo va en `EXPO_PUBLIC_API_URL`             |
| 2   | **Los días de la semana están invertidos.** Móvil: `0 = domingo` (como `Date.getDay()`). Backend: `DayOfWeekEnum` con `0 = lunes` y `6 = domingo`                                                                                                                                    | Traducir en `src/api/backend/equivalencias.ts`                                                            | Fase 2                                                              |
| 3   | **JWT distinto.** Backend devuelve `{ access, refresh }` (30 min y 7 días, y el `refresh` cambia en cada renovación); el móvil esperaba `{ usuario, token }` y **no renovaba** el token                                                                                              | Guardar el `refresh` y renovarlo; `/me/` y `/me/access/` para el usuario                                  | ✅ Fase 1                                                           |
| 4   | **Paginación.** El Backend devuelve `{ count, next, previous, results }`; el móvil espera arrays planos. Hay tres formas de lista: paginada, objeto con la lista adentro (`{message, spaces}`) y arreglo simple                                                                      | `peticionPagina()` y `peticionTodas()` en `src/api/cliente.ts`; cada adaptador sabe qué forma le toca     | ✅ Fase 1 (las funciones)                                           |
| 5   | **El login no habla el mismo idioma.** Backend pide `{ email, password }`; el móvil manda `{ correo, contrasena }`                                                                                                                                                                   | Traducir el cuerpo                                                                                        | ✅ Fase 1                                                           |
| 6   | **Estados y tipos.** Estados: **6** en el móvil contra **8** en el Backend (`PENDING`, `APPROVED`, `REJECTED`, `CANCELLED`, `RESCHEDULE_PROPOSED`, `IN_PROGRESS`, `OVERDUE`, `COMPLETED`). Tipos de usuario: **5** en el móvil contra **3** (`STUDENT`, `TEACHER`, `ADMINISTRATIVE`) | Tabla de equivalencias para los dos                                                                       | Tipos ✅ fase 1 (sin egresados, para después); estados en la fase 3 |
| 7   | **El APK solo habla por HTTPS.** Desde el #299 el APK ya no permite tráfico HTTP (`usesCleartextTraffic` quitado); un Django local por `http://` solo sirve en Expo Go                                                                                                               | El servidor de producción, con HTTPS                                                                      | ✅ Render tiene HTTPS                                               |
| 8   | **Errores.** `peticion()` descartaba el cuerpo del error, así que la pantalla veía «La API respondió 400 en …»                                                                                                                                                                       | Leer `{detail}`, `{detail, error_code}` y `{campo: [...]}` en `ErrorApi` (`codigo` y `campos`)            | ✅ Fase 1                                                           |

**Los roles ya coinciden.** `administrador`, `facilitador` y `gestor_espacios`, por **código** y no
por nombre (`Role.code`, migración `core.0004`). Ese bloqueante desapareció.

---

## 2. Endpoints, por módulo

**Leyenda:** ✅ existe una ruta del Backend que hace lo mismo · ⚠️ existe pero cambia algo (método,
forma del cuerpo o de la respuesta) · ❌ no existe.

`src/api` hace **109 llamadas** a `peticion()` con ruta, que son **103 endpoints distintos**: seis se
piden dos veces (`GET /espacios`, `GET /servicios` y `GET /usuarios` con y sin filtro para la
administración, y las tres funciones de asesoría que comparten ruta con su versión obsoleta). De esos
103, **75 tienen contraparte** en el Backend y **28 no**.

> Cómo se cuenta: `rg -c 'peticion<' src/api/*.ts` da **109** (sin contar `cliente.ts`, que es el
> propio cliente HTTP). Cada llamada se comprobó con su método y su ruta contra el `schema.yml`
> 2.0.1: **0 rutas inventadas y 0 métodos inexistentes**.

| Módulo              | Móvil                                                                | Backend                                                |                                                                                             |
| ------------------- | -------------------------------------------------------------------- | ------------------------------------------------------ | ------------------------------------------------------------------------------------------- |
| **Asesorías**       | `GET /asesorias/agenda`                                              | `/api/v1/advisories/agenda/`                           | ✅                                                                                          |
|                     | `POST /asesorias/citas`                                              | `/api/v1/advisories/appointments/`                     | ✅ con `desired_date`/`desired_time` y `accept_terms`; ya no exige franja                   |
|                     | `GET /asesorias/citas/mias`                                          | `/api/v1/advisories/appointments/`                     | ✅                                                                                          |
|                     | `POST /asesorias/citas/{id}/aprobar`                                 | `/api/v1/advisories/manage/appointments/{id}/approve/` | ✅ `scheduled_date`, `start_time`, `facilitator`, `virtual_link`                            |
|                     | `POST /asesorias/citas/{id}/cancelar`                                | `/api/v1/advisories/appointments/{id}/cancel/`         | ✅                                                                                          |
|                     | `POST /asesorias/citas/{id}/inasistencia`                            | `/api/v1/advisories/agenda/appointments/{id}/record/`  | ✅ `attended: false`                                                                        |
|                     | `POST /asesorias/citas/{id}/rechazar`                                | `/api/v1/advisories/manage/appointments/{id}/reject/`  | ✅ el motivo es obligatorio                                                                 |
|                     | `POST /asesorias/citas/{id}/reprogramar`                             | `/api/v1/advisories/appointments/{id}/reschedule/`     | ✅ solo fecha y hora                                                                        |
|                     | `POST /asesorias/citas/{id}/resultado`                               | `/api/v1/advisories/agenda/appointments/{id}/record/`  | ✅ `attended: true` y `quality_rating`                                                      |
|                     | `POST /solicitudes/cita/{id}/calificacion`                           | `/api/v1/advisories/appointments/{id}/rate/`           | ⚠️ el Backend lo cuelga de la cita, no de `/solicitudes/`                                   |
|                     | `GET` · `POST /asesorias/jornadas` · `PUT /{id}`                     | ❌                                                     | ❌ el Backend quitó `/manage/schedules/` en la 2.0.0: la asesoría no depende de una jornada |
|                     | `GET /asesorias/temas` · `POST` · `PUT`                              | `/advisories/topics/` · `/manage/topics/`              | ✅                                                                                          |
|                     | `GET /asesorias/temas/{id}/franjas`                                  | ❌                                                     | ❌ quitó `/topics/{id}/slots/`: la franja se calcula con fecha y hora                       |
| **Asistencia**      | `POST …/asistencia/abrir`                                            | `GET /api/v1/attendance/{id}/qr/`                      | ⚠️ es GET y el token lo genera el servidor; vale 4 h                                        |
|                     | `POST …/asistencia/qr`                                               | `POST /api/v1/attendance/`                             | ⚠️ la persona sale de la sesión, no del cuerpo; 201 la primera vez y 200 después            |
|                     | `GET …/asistencia`                                                   | `GET /api/v1/attendance/{id}/`                         | ⚠️ devuelve nombre, programa y semestre, sin id de usuario ni medio                         |
|                     | `POST …/asistencia/manual`                                           | ❌                                                     | ❌ no existe el registro a mano                                                             |
|                     | `POST …/asistencia/cerrar`                                           | ❌                                                     | ❌ no hay cierre: el token vence solo                                                       |
| **Auth**            | `POST /auth/login`                                                   | `/api/v1/token/` (+ `/token/refresh/`)                 | ⚠️ pide `{email,password}` y devuelve `{access,refresh}`                                    |
|                     | `POST /register`                                                     | `/api/v1/register/`                                    | ⚠️ falta la sede y la facultad (ver §3)                                                     |
| **Autoarchivo**     | `GET /autoarchivo`                                                   | `/api/v1/portal/self-archive/`                         | ✅                                                                                          |
| **Bloqueos**        | `GET /bloqueos` · `POST /bloqueos`                                   | `GET`/`POST /spaces/blocks/`                           | ⚠️ el espacio va por `?space=` y el POST con `confirm: true`                                |
|                     | `POST /bloqueos/afectadas`                                           | ❌                                                     | ❌ las afectadas llegan en el 409 del POST                                                  |
| **Capacitaciones**  | `GET` · `POST /capacitaciones/lineas` · `PUT /{id}`                  | `/trainings/lines/` · `/lines/manage/`                 | ✅                                                                                          |
|                     | `PATCH /lineas/{id}/estado`                                          | `PATCH /lines/manage/{id}/` (`is_active`)              | ✅                                                                                          |
|                     | `GET /lineas/{id}/solicitudes-activas`                               | `/trainings/requests/manage/`                          | ⚠️ hoy es un filtro `?line=&status=`, no una ruta aparte                                    |
|                     | `POST /capacitaciones/solicitudes`                                   | `/api/v1/trainings/requests/`                          | ⚠️ faltan novedades, datos del solicitante y `accept_terms`                                 |
|                     | `GET /capacitaciones/solicitudes/mias`                               | `/api/v1/trainings/requests/`                          | ✅                                                                                          |
|                     | `GET /capacitaciones/solicitudes/{id}`                               | `/trainings/requests/manage/{id}/`                     | ✅                                                                                          |
|                     | `…/aprobar` · `/rechazar` · `/nueva-fecha` · `/cerrar`               | `/manage/{id}/approve\|reject\|propose-date\|close/`   | ✅                                                                                          |
|                     | `PATCH …/responsable`                                                | `POST /manage/{id}/assign/`                            | ⚠️ es POST                                                                                  |
|                     | `…/responder-fecha`                                                  | `/requests/{id}/accept-date\|decline-date/`            | ✅                                                                                          |
|                     | `POST /solicitudes/capacitacion/{id}/calificacion`                   | ❌                                                     | ❌ solo existe `rate` de asesorías                                                          |
| **Contenidos**      | `GET` · `POST /contenidos`                                           | `/portal/manage/contents/`                             | ✅                                                                                          |
|                     | `PUT /contenidos/{id}`                                               | `/manage/contents/{slug}/`                             | ✅                                                                                          |
|                     | `PATCH /contenidos/{id}/publicacion`                                 | `…/{slug}/publish/` y `/hide/`                         | ⚠️ dos rutas, no un PATCH                                                                   |
|                     | `PATCH /contenidos/orden`                                            | `…/manage/contents/reorder/`                           | ⚠️ el Backend lo expone como POST                                                           |
| **Espacios**        | `GET` · `POST /espacios` · `PUT /{id}`                               | `/spaces/` · `/spaces/manage/`                         | ✅                                                                                          |
|                     | `GET /espacios/{id}/disponibilidad`                                  | `/spaces/{id}/availability/`                           | ✅                                                                                          |
|                     | `PATCH /espacios/{id}/estado`                                        | `POST /spaces/manage/{id}/status/`                     | ⚠️ es POST                                                                                  |
|                     | `GET /espacios/{id}/reservas-futuras`                                | `/spaces/manage/reservations/`                         | ⚠️ hoy es un filtro `?space=&date_from=&status=`                                            |
|                     | `POST /reservas`                                                     | `/api/v1/spaces/reservations/`                         | ⚠️ faltan recursos de apoyo, datos del solicitante y `accept_terms`                         |
| **Estadísticas**    | `GET /estadisticas/registros`                                        | ❌                                                     | ❌ solo hay `summary/` y `export/`                                                          |
| **Fotos de Inicio** | 6 rutas (`GET`, `POST`, administración, orden, `PUT`, publicación)   | ❌                                                     | ❌ el recurso no existe: rutas y campos propuestos en el documento de campos                |
| **Guías**           | 6 rutas (`GET`, `POST`, administración, `PUT`, detalle, publicación) | ❌                                                     | ❌ no hay modelo de guías: los contenidos del portal son aviso, noticia y página            |
| **Historial**       | `GET /solicitudes/{tipo}/{id}/historial`                             | `/me/requests/{id}/`                                   | ✅ el historial viene dentro del detalle                                                    |
| **Notificaciones**  | `GET /notificaciones`                                                | `/notifications/me/`                                   | ✅                                                                                          |
|                     | `PATCH /notificaciones/{id}/leida`                                   | `/notifications/me/{id}/read/`                         | ⚠️ es POST                                                                                  |
| **Parámetros**      | `GET /parametros`                                                    | `/config/parameters/`                                  | ⚠️ son cuatro rutas: `parameters`, `periods`, `holidays` y `schedules`                      |
|                     | `PUT /parametros`                                                    | `/config/parameters/{code}/`                           | ⚠️ uno por código, y es PATCH                                                               |
| **Perfil**          | `GET` · `PATCH /perfil`                                              | `/api/v1/me/`                                          | ✅                                                                                          |
| **Recursos**        | `GET /recursos`                                                      | `/portal/resources/`                                   | ✅                                                                                          |
| **Reservas**        | `GET /reservas/mias` · `GET /reservas/{id}`                          | `/me/requests/` · `/{id}/`                             | ✅                                                                                          |
|                     | `POST /reservas/terceros`                                            | `/spaces/manage/reservations/`                         | ✅ con `requester_email`                                                                    |
|                     | `POST /reservas/{id}/decision`                                       | `…/manage/reservations/{id}/approve\|reject\|cancel/`  | ✅ son tres rutas                                                                           |
| **Servicios**       | `GET /servicios` · `GET /servicios/{id}`                             | `/portal/services/` · `/{slug}/`                       | ✅                                                                                          |
|                     | `POST` · `PUT` · `PATCH /estado`                                     | ❌                                                     | ❌ el portal solo tiene GET                                                                 |
| **Solicitudes**     | `GET /solicitudes/mias/{id}`                                         | `/api/v1/me/requests/{id}/`                            | ✅                                                                                          |
| **Tablets**         | `GET` · `POST /tablets` · `PUT /{id}`                                | `/tablets/manage/`                                     | ✅                                                                                          |
|                     | `PATCH /tablets/{id}/estado`                                         | `PATCH /tablets/manage/{id}/`                          | ✅                                                                                          |
|                     | `GET /tablets/disponibilidad`                                        | `/tablets/availability/`                               | ✅                                                                                          |
|                     | `GET /tablets/codigo/{codigo}`                                       | ❌                                                     | ❌ no hay búsqueda por código; propuesto `?search=`                                         |
|                     | `GET /tablets/condiciones`                                           | ❌                                                     | ❌ solo guarda `conditions_accepted`                                                        |
|                     | `GET /prestamos/mios` · `POST /prestamos`                            | `/tablets/loans/`                                      | ✅                                                                                          |
|                     | `GET /prestamos/{id}`                                                | `/tablets/manage/loans/{id}/`                          | ✅                                                                                          |
|                     | `GET /prestamos/vencidos`                                            | `/tablets/manage/loans/?status=OVERDUE`                | ✅                                                                                          |
|                     | `POST /prestamos/{id}/entrega` · `/devolucion`                       | `…/manage/loans/{id}/deliver/` · `/return/`            | ✅                                                                                          |
|                     | `GET /prestamos/{id}/constancia`                                     | ❌                                                     | ❌ **no hace falta**: la app arma la constancia con el detalle                              |
| **Usuarios**        | `GET /usuarios`                                                      | `/api/v1/users/`                                       | ✅                                                                                          |
|                     | `PUT /usuarios/{id}/roles`                                           | `POST`/`DELETE /users/{user_id}/roles/`                | ⚠️ uno por uno, no un PUT con la lista                                                      |
|                     | `PUT /usuarios/{id}/permisos`                                        | ❌                                                     | ❌ el Backend solo tiene permisos **por rol** (`Role.permissions`)                          |

**Resumen:** **55 ✅ · 20 ⚠️ · 28 ❌ = 103** endpoints. Con contraparte (✅+⚠️) **75**; sin ella, **28**.

### 2.1 Lo que cambió con la 2.1.0

La tabla de arriba es contra la 2.0.1. La 2.1.0 agrega rutas para casi todos los ❌; cada uno se
confirma al conectar su módulo:

| Módulo              | Ruta nueva en la 2.1.0                                                                                                                                                              |
| ------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Asistencia**      | `POST /attendance/{id}/manual/` (registro a mano, con o sin cuenta). No hay «abrir» ni «cerrar»: el QR vale 4 h desde el inicio de la sesión y cualquiera con cuenta puede escanear |
| **Fotos de Inicio** | `GET /portal/home-photos/` (sin sesión) y `/portal/manage/home-photos/` con `reorder/`; la imagen va en `image`                                                                     |
| **Guías**           | `GET /portal/guides/` (sin sesión) y `/portal/manage/guides/`; el PDF va en `file` y `updated_at` trae hora                                                                         |
| **Servicios**       | `/portal/manage/services/` y `/portal/manage/service-categories/`                                                                                                                   |
| **Capacitaciones**  | `POST /trainings/requests/{id}/rate/`                                                                                                                                               |
| **Tablets**         | `GET /tablets/manage/?search=` y la página `condiciones-tablets` del portal                                                                                                         |
| **Usuarios**        | `GET`/`PUT /users/{id}/permissions/` (`extra_permissions`) y `GET /users/?role=`                                                                                                    |
| **Solicitudes**     | `GET /me/requests/` y `/me/requests/{id}/`, con el historial                                                                                                                        |

Las jornadas y las franjas de asesoría ya no existen: esas funciones se borran al conectar Asesorías.
Los archivos se suben en `multipart/form-data` (foto del espacio en `photo`, fotos de Inicio en
`image`, PDF de las guías en `file` y foto de perfil en `photo`).

---

## 3. Lo que falta campo por campo

Esto ya no va por endpoint sino por **dato**: es lo que la app ya pide y el Backend no recibe. Lo
desarrolla, con las preguntas para el equipo del servidor, el documento **«App móvil y Backend:
campos pendientes y archivos»**; aquí queda el resumen para no tener que abrirlo.

> **Con la 2.1.0 está todo resuelto**, con estos nombres: `campus` (`VALLEDUPAR` o `AGUACHICA`),
> `faculty` y `position` en el registro y el perfil; `contact_phone`, `campus`, `education_level`,
> `faculty`, `program` y `semester` en las cuatro solicitudes; `notes` y `accept_terms` en la
> capacitación (máximo 25 participantes); `support_resources` y `accept_terms` en la reserva;
> `brand`, `asset_value` y `device_type` en la tablet; `format_condition`, `signature` y
> `receipt_code` en la entrega y la constancia; y en `statistics/summary/`, `by_campus`, `by_topic`,
> `by_weekday`, `response_hours`, `tablet_loans`, `average_rating` y `attendees`. Las tablas de abajo
> quedan como registro de lo que se pidió. Lo que sigue pendiente está en §3.1.
>
> El Backend no exige la sede al pedir una tablet ni en la capacitación, para no bloquear a la web;
> la app la sigue exigiendo en su formulario.

### 3.1 Lo que sigue pendiente (24 de noviembre)

| Tema                       | Qué pasa                                                                                                                                             | Quién                |
| -------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------- |
| **Firma del personal**     | El perfil conectado detecta el campo `signature` y la constancia consume las firmas del personal cuando el Backend las publica. Ver §7.              | Backend              |
| **Cuenta desactivada**     | `/token/` responde 401 igual que con una contraseña incorrecta, así que la app no puede decir «tu cuenta está inactiva» (HU-05, CA3). Se sugirió 403 | Backend (no bloquea) |
| **Dirección en el perfil** | El Backend no la tiene: con la API, la app la oculta                                                                                                 | —                    |
| **Egresados**              | El Backend no tiene ese tipo de usuario                                                                                                              | Para después         |

### Prioridad alta: la app lo pide y el Backend no lo recibe

| Dato                                                                                   | Dónde                                | Estado en el Backend (`53d1350`)                                                  |
| -------------------------------------------------------------------------------------- | ------------------------------------ | --------------------------------------------------------------------------------- |
| **Sede de la persona** (Valledupar o Aguachica)                                        | las cuatro solicitudes y el registro | no existe en el usuario ni en la solicitud                                        |
| **Solicitud de capacitación**: novedades, datos del solicitante y `accept_terms`       | `POST /trainings/requests/`          | `TrainingRequest` no tiene ninguno de los tres                                    |
| **Reserva de espacios**: recursos de apoyo, datos del solicitante y `accept_terms`     | `POST /spaces/reservations/`         | no existen                                                                        |
| **Registro**: sede y facultad                                                          | `POST /register/`                    | `Register` no las tiene                                                           |
| **Tablets y constancia**: marca, valor y tipo de la tablet; estado del formato y firma | `POST …/deliver/`                    | `Tablet` no tiene marca ni valor; la entrega no tiene estado del formato ni firma |

### Prioridad media

| Tema                                       | Qué falta                                                                                                                                                                                                              |
| ------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Archivos**                               | Cómo se suben (`multipart/form-data`) y dónde se guardan en producción (`MEDIA_ROOT` o un servicio externo). Hoy la app manda la **ruta local** de la foto del espacio dentro del JSON, que el servidor no puede abrir |
| **Estadísticas**                           | Sede, temáticas (tema de asesoría y línea de formación), tiempo de respuesta, duración de los préstamos y calificación promedio en `summary/`; y una serie por día de la semana para la afluencia del Dashboard        |
| **Asistencia con QR**                      | El registro a mano y cinco preguntas: la ventana de 4 h, si se valida que quien escanea esté inscrito, el id y el medio de cada asistente, y si entra en los registros de uso                                          |
| **Guías de la biblioteca**                 | El modelo y las rutas, con el PDF y `updated_at` con hora                                                                                                                                                              |
| **Fotos de Inicio y permisos por persona** | El recurso de fotos (máximo 5 publicadas) y una lista de permisos **aparte de los roles**                                                                                                                              |

### Prioridad baja

| Tema                          | Qué falta                                                          |
| ----------------------------- | ------------------------------------------------------------------ |
| **Servicios del portal**      | Crear, editar y activar o desactivar: hoy el portal solo tiene GET |
| **Calificar la capacitación** | `POST /trainings/requests/{id}/rate/`, igual que el de asesorías   |
| **Koha para el personal**     | La dirección de `KOHA_STAFF_URL`: la app la usa en el #311         |

### Lo que la app resuelve por su cuenta

Para no pedirle cambios de forma al Backend, la app se adapta: `src/api/cliente.ts` hace lo común
(prefijo, token y su renovación, errores, paginación) y `src/api/backend/` traduce lo de cada módulo
(rutas, nombres de los campos, días de la semana, estados y tipos de usuario).

Y **deja de enviar** lo que el Backend no necesita: la sede de la reserva, la identificación, los
nombres de los participantes de la capacitación y la asignatura aparte del grupo.

---

## 4. Estado por fases

El perfil `integracion` activa los módulos conectados de las fases 1 a 5. La auditoría de
`USAR_MOCKS=false` y las excepciones están en §7.

- **`usaApi(modulo)`** (`src/api/cliente.ts`) decide en cada función. Es `true` si
  `EXPO_PUBLIC_USAR_MOCKS=false`, o si el módulo está en `EXPO_PUBLIC_API_MODULOS` (por ejemplo
  `sesion`). Así el APK de demostración sigue con datos de prueba mientras se conecta lo demás.
- **Cada módulo** cambia `USAR_MOCKS` por `usaApi('…')` en sus funciones y escribe su adaptador en
  `src/api/backend/`. Las pantallas y los hooks se adaptan cuando el contrato cambia la interacción.
- **Mientras se mezclan:** al entrar con una cuenta real, los módulos que siguen con datos de prueba
  están guardados con los ids de los usuarios de prueba, así que, por ejemplo, Mis solicitudes sale
  vacía hasta la fase 3.

| Fase | Qué                                                                                                                                                                                                                                                             | Módulos y estado                                                                                                                      |
| ---- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------- |
| 0    | Probar Render: rutas públicas, login, `/me/`, errores y paginación                                                                                                                                                                                              | Verificación inicial realizada, hallazgos en §5                                                                                       |
| 1    | El cliente (errores, renovación del token, paginación, servidor lento) y la sesión: login, `/me/`, `/me/access/` (el superusuario cuenta como `administrador`), registro, política y perfil                                                                     | `sesion` integrado                                                                                                                    |
| 2    | Lectura pública: servicios, avisos de Inicio, recursos, guías, notificaciones, fotos de Inicio, y periodos, festivos, horarios y plazos (los días hábiles de todos los calendarios)                                                                             | `servicios`, `contenidos`, `recursos`, `guias`, `notificaciones`, `fotosInicio`, `parametros` integrados                              |
| 3    | Solicitudes de la comunidad, **cada una con su catálogo**: espacios (con disponibilidad) y reservas, temas y asesorías (sin jornadas ni franjas), líneas y capacitaciones, tablets, y Mis solicitudes con historial. La foto de perfil se completó en la fase 6 | `espacios`, `asesorias`, `capacitaciones`, `tablets`, `solicitudes` integrados                                                        |
| 4    | Personal: bandejas, entrega y devolución con firma y `receipt_code`, y la administración                                                                                                                                                                        | `reservas`, `bloqueos`, `usuarios` y la parte del personal de los anteriores, integrados (incluidas las cinco acciones de la fase 4b) |
| 5    | Estadísticas y asistencia (#231)                                                                                                                                                                                                                                | `estadisticas`, `asistencia` integrados                                                                                               |
| 6    | Cierre y prueba con APK contra Render (HTTPS)                                                                                                                                                                                                                   | Configuración y auditoría listas. Compilación y validación en vivo pendientes (§7)                                                    |

En la fase 2 ya se pueden habilitar las lecturas públicas de avisos y recursos con `EXPO_PUBLIC_API_MODULOS=sesion,contenidos,recursos` y `EXPO_PUBLIC_USAR_MOCKS=true`. `contenidos` activa la lectura de Inicio, solo avisos y noticias: las páginas (`PAGE`, como `autoarchivo`) no son novedades. La administración de contenidos se conectó en la fase 4. Para abrir recursos protegidos se requiere una sesión real, ya que Render entrega su URL después del login. Render puede devolver una lista vacía cuando no hay avisos publicados.

Agrega `servicios` a `EXPO_PUBLIC_API_MODULOS` para leer el catálogo y las fichas de Render. La fase 4 conectó también la administración del catálogo. Virtualteca abre la solicitud de tablet y Hemeroteca conserva su ficha informativa. La app muestra los servicios activos que puede clasificar en sus categorías existentes.

`guias` activa el listado, el detalle y la gestión de guías (requiere `sesion` para gestionar). `notificaciones` activa la bandeja y el marcado como leída de la cuenta real. En modo mixto, las solicitudes simuladas solo generan notificaciones simuladas.

`parametros` lee periodos, festivos y horarios de `config/` (públicos) y traduce el día de la semana (`0` = lunes en el Backend, `0` = domingo en la app). Con eso, todos los calendarios de la app, también los de las solicitudes que siguen con datos de prueba, usan los días hábiles del servidor. Los plazos (`config/parameters/`) solo los puede leer quien administra los parámetros; los demás leen los plazos públicos de `/config/rules/`. La fase 4 conectó la escritura de plazos, periodos, festivos y horarios. Los textos automáticos son plantillas del servidor. `fotosInicio` lee las fotos publicadas; sin ninguna o si falla la consulta, Inicio muestra la bienvenida, y la administración se conectó en la fase 4.

**Por qué los catálogos van en la fase 3 con sus solicitudes:** las citas, capacitaciones y reservas de prueba apuntan a los ids de los temas, líneas y espacios de prueba. Si el catálogo viniera de Render y la solicitud siguiera simulada, pedir un servicio fallaría porque el tema, la línea o el espacio «no existe».

**Fase 3 · `espacios`:** el catálogo (`/spaces/`, con el horario de cada espacio como texto), la disponibilidad, la solicitud de reserva y «Mis reservas» de la comunidad. La disponibilidad se pide por mes (`?view=month`) y el Backend la entrega en tramos de largo variable; la app arma franjas de una hora desde la apertura, y una hora queda reservada o bloqueada si cualquier parte de ella lo está. La anticipación mínima la marca la app («Faltan menos de 72 h…»), como en sus datos de prueba. Un conflicto (409 `SCHEDULE_CONFLICT`) trae tramos libres del mismo día, que la app ofrece con la duración pedida. «Mis reservas» sale de `/me/requests/?service=SPACE_RESERVATION` más el detalle de cada una: el detalle trae el **nombre** del espacio y no su id, así que se busca en el catálogo (pedido al Backend: `space_id` en el detalle). La bandeja del personal y la administración de espacios se conectaron en la fase 4.

**Fase 3 · `asesorias`:** los temas (los activos de `/advisories/topics/` para la comunidad; todos, de `/advisories/manage/topics/`, para quien administra asesorías, que también los crea y edita), pedir la asesoría con fecha y hora deseadas y «Tus datos», mis citas, cancelar (con motivo), reprogramar (el Backend cancela la cita y crea otra pendiente) y calificar. En la app, el id de la cita es su `request_id`, el de «Mis solicitudes»; para cancelar, reprogramar y calificar se usa el `id` de la cita, que la app recuerda al leerlas. Mientras la cita no se aprueba, la hora de fin sale de `advisory-duration-minutes`. La agenda del facilitador y la bandeja de aprobación se conectaron en la fase 4.

**Fase 3 · `capacitaciones`:** las líneas (las activas de `/trainings/lines/` para la comunidad; todas, de `/trainings/lines/manage/`, para quien administra la formación, que también las crea, edita y activa o desactiva, con el aviso de las solicitudes activas de la bandeja), pedir la capacitación con «Tus datos», mis capacitaciones, aceptar o rechazar la nueva fecha (`accept-date` y `decline-date`) y calificar. El id de la solicitud es el de «Mis solicitudes». El Backend no guarda los nombres de los participantes ni la asignatura aparte: la asignatura va con el grupo en `group_or_subject` («Sistemas 7 · Investigación»). Su modalidad `HYBRID` se muestra como presencial. La bandeja de formación del personal se conectó en la fase 4.

**Fase 3 · `tablets`:** la disponibilidad (`/tablets/availability/?hours=1`, pide sesión): cada 30 minutos, cuántas tablets quedan libres para una hora; con eso la app arma sus franjas y calcula cuántas horas seguidas se pueden pedir. Desde el contrato 2.2.0, la app usa el `total` del Backend cuando viene y, si falta, el mayor número libre del día (ver §8.3). Pedir la tablet (`/tablets/loans/`, con «Tus datos»; las condiciones y la responsabilidad van en un solo `accept_terms`); sin tablet libre (409), la app ofrece los `next_slots`. Mis préstamos: reservado, entregado (`IN_PROGRESS`), vencido (`OVERDUE`), devuelto o cancelado. Las condiciones salen de la página `condiciones-tablets` del portal; una consulta fallida muestra Reintentar y un contenido vacío se indica como tal. El inventario, la entrega, la devolución y la constancia se conectaron en la fase 4.

**Fase 3 · `solicitudes`:** «Mis solicitudes» desde `GET /me/requests/` y el historial de cada una desde `GET /me/requests/{id}/`. Se filtra por estado en la app, con el estado ya traducido (por ejemplo, aprobada junta aprobada y en curso). El préstamo de tablet pasa por su propio estado, como en los datos de prueba. **Se activa junto con `espacios`, `asesorias`, `capacitaciones` y `tablets`:** el id de las cuatro es el de la solicitud general (`request_id`), y el detalle de cada una lo busca en su servicio por ese id.

**Para probar la integración contra Render**, usa el perfil y el recorrido de §7.

**Pendiente de pedir al Backend (no bloquea):** `space_id` en el detalle de `/me/requests/{id}/` de una reserva, para no buscar el espacio por su nombre.

Autoarchivo y Koha toman sus enlaces de los endpoints del portal. Las direcciones de demostración se usan en modo de prueba. Ver §7 para los campos y el formato que debe publicar el Backend.

**Catálogo y repositorio** van aparte: no pasan por el Backend.

---

## 5. Lo que se encontró en Render (24 de noviembre)

Pruebas de la fase 0 (rutas públicas, login con una cuenta de estudiante y con la de la
administración, y errores provocados) y de la fase 1 (el cliente compilado y llamado desde Node):

- **El servidor se duerme.** Render, en su plan gratis, lo apaga cuando nadie lo usa: la primera
  llamada tardó **35 s** y las demás entre 0,1 y 1,5 s. La app espera hasta 60 s y, desde los 8 s,
  dice «Conectando con la biblioteca…» (`src/store/conexion.ts`). Antes de una demostración, abrir
  la app un minuto antes.
- **Datos de prueba de los desarrolladores**, no de la biblioteca: temas y líneas de ejemplo, un solo
  espacio, sin contenidos ni guías, y **el horario de atención vacío** (`config/schedules/` responde
  `[]`): sin él, los calendarios de la app no ofrecen ningún día. Se pidió `seed_library_data`.
- **La foto del espacio** apunta al panel de Supabase y devuelve HTML, no la imagen. Se pidió la
  dirección pública.
- **El login falla en inglés** («No active account found…»); la app muestra su propio mensaje para el 401. Se pidió en español.
- **Los servicios no coinciden** con los de la app (`slug` distintos, sigue la Hemeroteca, faltan el
  préstamo de libros y el de computadores). Para la fase 2: la categoría sale de `access_url`, y el
  catálogo se carga como el acordado con la bibliotecóloga.
- **`config/parameters/` pide sesión**: sin cuenta, los días hábiles se arman con `config/schedules/`,
  `config/holidays/` y `config/calendar/check/`, que son públicas.
- **La cuenta de la administración** es superusuaria y tiene el rol `administrador`. No se pide otra:
  `set_library_admin` deja una sola persona con ese rol y se lo quitaría.

Los tres documentos de la entrega de la 1.1 son:

- **este archivo**, con el inventario de endpoints y el plan;
- **«App móvil y Backend: campos pendientes y archivos»**, con los 13 temas campo por campo y las
  preguntas para el equipo del servidor;
- la **guía técnica** (`docs/guia-tecnica.md`), que explica cómo está hecha la app.

---

## 6. Implementación de las fases 4 y 5

**Rama:** `chore/integracion-api-personal`, que sale de la del #321. Un solo PR al final, con un commit por servicio, como la fase 3.

**Reglas, las mismas de las fases 1 a 3:**

- Cada función elige con `usaApi('<modulo>')` y traduce en `src/api/backend/<modulo>.ts`. Las pantallas y los hooks se adaptan cuando el contrato cambia la interacción.
- Se reusan `equivalencias.ts` (estados, días, sede), `datosSolicitanteHaciaBackend()` y las funciones de lectura de cada servicio.
- El id de toda solicitud en la app es el `request_id`. Si una acción del Backend pide otro id, se guarda la correspondencia, como `idsCita` en `src/api/asesorias.ts`.
- Antes de escribir cada adaptador, se compara con el contrato: `docs/schema.yml` 2.1.0 de `LibniT/BackEnd-Biblioteca`, o `/api/schema/` de Render. Hay que revisar campos, nulos, `enum`, la forma de la lista (paginada, objeto o arreglo) y los errores.
- Se prueba con Node, compilando el adaptador con TypeScript y las respuestas reales guardadas. El typecheck se corre **sin** `expo-env.d.ts`, porque ese archivo no se sube al repositorio.

**Orden implementado.** La prueba en vivo de estos flujos con la cuenta de administración queda pendiente:

| #   | Módulo                                                                   | Rutas del Backend                                                                                                                                                                                                                                                                                                                                                       | Notas                                                                                                                                                                                                               |
| --- | ------------------------------------------------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1   | `reservas` (bandeja de HU-19)                                            | `GET /spaces/manage/reservations/` (filtros `status`, `space`, `date_from`, `date_to`), `GET`/`PATCH …/{id}/`, `POST …/{id}/approve\|reject\|cancel/` (`reason`, obligatorio para rechazar o cancelar) y `POST /spaces/manage/reservations/` para terceros (`requester_email`)                                                                                          | Comprobar si el `id` de la bandeja es el `request_id`. Un 409 trae `alternative_slots`, igual que la comunidad                                                                                                      |
| 2   | `bloqueos` (HU-20)                                                       | `GET`/`POST /spaces/blocks/` (con `confirm: true`; un 409 trae las reservas afectadas) y `POST /spaces/blocks/{id}/cancel/` (`reason`)                                                                                                                                                                                                                                  |                                                                                                                                                                                                                     |
| 3   | `espacios`, administración (HU-16)                                       | `/spaces/manage/` (CRUD; la foto va en `photo` por `multipart`), `POST …/{id}/status/` y `/spaces/manage/{space_pk}/schedules/`                                                                                                                                                                                                                                         | El horario del espacio es por día (`0` = lunes)                                                                                                                                                                     |
| 4   | `asesorias`, personal (HU-15)                                            | `GET /advisories/manage/appointments/`, `POST …/{id}/approve/` (`scheduled_date`, `start_time`, `facilitator`, `virtual_link`), `…/reject/` (`reason`) y `…/cancel/`; agenda con `GET /advisories/agenda/` y `POST /advisories/agenda/appointments/{id}/record/` (`attended`, notas); facilitadores con `GET /users/?role=facilitador`                                  | 400 si el facilitador ya tiene otra asesoría aprobada a esa hora                                                                                                                                                    |
| 5   | `capacitaciones`, bandeja (HU-12)                                        | `/trainings/requests/manage/` (filtros `line`, `status`, `responsible`, `from`, `to`), `…/{id}/approve\|reject\|propose-date\|assign\|close\|cancel/` y `…/manage/responsibles/`                                                                                                                                                                                        | El id ya es el de la solicitud                                                                                                                                                                                      |
| 6   | `tablets`, personal (HU-21, 23 y 24)                                     | Inventario `/tablets/manage/` (`?search=`; `brand`, `asset_value`, `device_type`). Préstamos `/tablets/manage/loans/` (`status` con comas, `search`, `has_incident`). `…/{id}/deliver/` (`tablet` con el código interno, `format_condition` `NEW\|OPTIMAL\|OTHER`, `observations`, `signature` `{path, width, height, signed_at}`). `…/{id}/return/` y `…/{id}/cancel/` | La constancia sale del detalle e imprime el `receipt_code` del Backend en lugar del código que calcula la app. Los vencidos son `status=OVERDUE`. La firma del personal espera a que el Backend la agregue a `/me/` |
| 7   | `usuarios` (HU-07)                                                       | `GET /users/` (`?role=`), `POST`/`DELETE /users/{id}/roles/` (el rol `administrador` no se asigna por la API), `PUT /users/{id}/permissions/` (lista completa) y `PATCH /users/{id}/` (`is_active`)                                                                                                                                                                     | Los permisos adicionales se traducen con `equivalencias.ts`                                                                                                                                                         |
| 8   | `servicios`, `contenidos` y `fotosInicio`, administración (HU-04 y #290) | `/portal/manage/services/{slug}/` y `service-categories/`; `/portal/manage/contents/{slug}/` con `publish/`, `hide/` y `reorder/`; `/portal/manage/home-photos/` (`image` por `multipart`, máximo 5 publicadas, `reorder/`)                                                                                                                                             | Hoy la comunidad ya lee los tres desde el Backend                                                                                                                                                                   |
| 9   | `parametros`, guardar (HU-28)                                            | `PATCH /config/parameters/{code}/` por cada plazo que cambie, y el CRUD de `periods/`, `holidays/` y `schedules/` comparando con lo que ya había                                                                                                                                                                                                                        | Quitar el aviso «todavía no se guardan» de `actualizarParametros()`                                                                                                                                                 |

**Fase 5 · Estadísticas:** Estadísticas y la afluencia del Dashboard leen `statistics/summary/`.
El CSV y PDF se descargan de `statistics/export/` con los filtros activos. El Backend no ofrece
un listado JSON de registros individuales, así que la pestaña Registros solo aparece con datos
de prueba. El CSV del servidor sí contiene el detalle. El conteo de asistentes del resumen
incluye las marcaciones con QR y a mano.

**Fase 5 · Asistencia (#231):** el QR usa el token de `attendance/{request_id}/qr/` y vence
automáticamente según `valid_until` (normalmente cuatro horas desde el inicio). La API no
ofrece acciones para abrir, cerrar o regenerar la asistencia. El escáner de Inicio y del Dashboard
acepta el QR con cualquier cuenta iniciada. La lista del personal muestra los registros con su
medio. Para marcar a mano con cuenta, la API pide su UUID. Para una persona sin cuenta, pide
el nombre y admite tipo, programa y semestre.

La prueba en vivo de las fases 1 a 5 se agrupó en la fase 6.

## 7. Fase 6 · Auditoría y prueba con APK

### Rutas provisionales

Se revisaron las llamadas HTTP de `src/api` y la condición que las precede. Con
`EXPO_PUBLIC_USAR_MOCKS=false`, `usaApi(modulo)` es verdadero para todos los módulos. No quedan
llamadas alcanzables a rutas provisionales en español con ese ajuste.

Se eliminaron las ramas inalcanzables de asesorías, asistencia, bloqueos y los demás módulos
con rutas provisionales. Los datos de prueba siguen disponibles con el interruptor por módulo.

### Ajustes del cierre

| Área                      | Comportamiento de la app                                                                                                                                                                                                                                                                                                                   | Pendiente del Backend                                                                                                                                                                            |
| ------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Parámetros                | Horarios permite agregar, editar y quitar franjas de un día. Valida cruces antes de reconciliar las franjas con `/config/schedules/`. La disponibilidad con datos de prueba respeta los descansos entre franjas.                                                                                                                           | Confirmar en Render que los calendarios de espacios, asesoría y tablets respeten la jornada partida y los horarios propios de cada servicio.                                                     |
| Perfil                    | Lee `photo` desde `GET /me/`. Envía JPG, PNG o WEBP de hasta 5 MB con `PATCH /me/` multipart y quita la foto con `{"photo":null}`. Actualiza el perfil y la sesión, y usa iniciales cuando no hay foto.                                                                                                                                    | Verificar en Render que las direcciones de las fotos devueltas sean públicas y que la eliminación persista.                                                                                      |
| Identificadores           | Mis reservas prefiere `space_id` del detalle (incluido en `details` o en la raíz) y conserva la búsqueda por nombre. Asesorías prefiere `facilitator_id` en la gestión, con el criterio anterior de nombre o correo si falta.                                                                                                              | Publicar y documentar los identificadores estables en esas respuestas.                                                                                                                           |
| Koha                      | Usa `url` de `GET /portal/koha-opac/` para el OPAC. En Gestión aparece «Ingresar a Koha» solo si hay `staff_url`. Koha recibe las peticiones sin el token de la app. Si la URL pública es nula, se muestra el mensaje del portal.                                                                                                          | Configurar `KOHA_OPAC_URL` en Render y publicar `staff_url` (#311).                                                                                                                              |
| Firma                     | Mi firma aparece en perfiles del personal si `GET /me/` incluye `signature`, incluso si vale `null`. Guarda o quita la firma con `PATCH /me/`. La constancia lee `delivery.responsible_signature` y `return_record.responsible_signature` si están presentes y conserva «firmado con su cuenta» si no hay firma.                           | Confirmar y publicar esos campos. Formato propuesto para cada firma: `{path, width, height, signed_at}` o `null`. El Backend debe conservar la firma que tenía el responsable en cada operación. |
| Autoarchivo y repositorio | Lee `repository_url`, `message` y `guide` de `GET /portal/self-archive/`. La URL sirve para buscar en DSpace, abrir el repositorio y reconocer el acceso del servicio Depósito de trabajos de grado. Si la guía es nula, muestra el mensaje del Backend. Si el contenido no tiene los cuatro bloques, muestra el texto publicado tal cual. | Publicar `repository_url` y la guía con el formato propuesto abajo.                                                                                                                              |
| Cuenta inactiva           | Un 403 de `POST /token/` muestra «Tu cuenta está inactiva. Contacta a la biblioteca para más información.» Un 401 conserva el mensaje de credenciales incorrectas.                                                                                                                                                                         | Confirmar en Render el 403 para una cuenta inactiva con credenciales correctas. En la prueba anterior el servidor respondió 401.                                                                 |
| Jornadas de asesoría      | El flujo vigente usa `/advisories/appointments/` por fecha y hora.                                                                                                                                                                                                                                                                         | Las antiguas jornadas y franjas administrativas fueron retiradas del Backend.                                                                                                                    |
| Estadísticas y asistencia | El detalle individual sale en el CSV. El QR vence automáticamente.                                                                                                                                                                                                                                                                         | El contrato no ofrece listado JSON de registros ni acciones para abrir, cerrar o regenerar el QR.                                                                                                |

Si falla la consulta de un enlace del portal, la pantalla ofrece **Reintentar**. Si `url` o
`repository_url` viene como `null`, la pantalla muestra `message` y oculta la búsqueda y la
apertura de esa plataforma. Si se desactiva el módulo conectado, el mock responde con
las direcciones de demostración. Las búsquedas públicas quedan habilitadas con `servicios`
para Koha y con `autoarchivo` para DSpace en el perfil `integracion`.

### Formato propuesto para `guide.body`

Cada título ocupa una línea y aparece una vez. Cada bloque lleva uno o más elementos en
líneas que empiezan por `- `. Se admiten líneas en blanco entre elementos o títulos.

```markdown
## Procedimiento

- Envía el trabajo de grado al repositorio.

## Requisitos

- Incluye la autorización de publicación.

## Formatos

- Entrega el documento en PDF.

## Metadatos

- Indica el título y el nombre de cada autor.
```

Los hallazgos de la primera prueba en Render están en §5. Quedan por verificar también los
datos de biblioteca, los servicios publicados y los tipos de usuario aceptados al registrarse (§3.1).

### Preparar e instalar el APK

María ejecuta desde `chore/integracion-api-estadisticas`:

```bash
npx eas-cli@latest build -p android --profile integracion
```

El perfil usa HTTPS en Render y los mismos módulos que `.env.example`, incluidos
`estadisticas`, `asistencia` y `autoarchivo`. Las variables `EXPO_PUBLIC_*` quedan incorporadas al APK.
Cuando EAS termine, instala el APK desde el enlace de la compilación en un Android con cámara.
El perfil `preview` sigue siendo el APK de demostración con mocks. Ambos comparten el
identificador de la app, así que instalar uno puede reemplazar el otro.

### Pruebas con el APK por rol

- **Comunidad.** Abrir Inicio sin sesión y revisar servicios, fotos, guías, Koha y autoarchivo.
  Entrar con una cuenta vigente y probar también el acceso con una inactiva. Cambiar la foto,
  volver a entrar y quitarla. Verificar el rechazo de un formato incompatible y de un archivo
  de más de 5 MB. Enviar una reserva, una asesoría, una capacitación y un préstamo de tablet.
  Revisar Mis solicitudes, historial y notificaciones. Escanear dos veces el QR de la misma
  sesión y comprobar con el facilitador que solo hay un registro.
- **Administración.** Guardar y volver a abrir un día con 07:00–12:00 y 14:00–21:00. Editar una
  franja, quitar otra y comprobar el rechazo de un cruce. Revisar el catálogo de espacios,
  bloques y contenidos del portal. Probar altas y permisos de personal, los filtros del Dashboard
  y la exportación de CSV y PDF. Entregar y devolver una tablet de prueba, compartir la constancia
  con su código y verificar la firma del responsable si el Backend ya la devuelve. Confirmar
  que Mi firma solo aparece si el perfil admite el campo. Comprobar el enlace de personal a Koha
  con y sin `staff_url`.
- **Facilitador.** Abrir una asesoría asignada en Agenda y una capacitación desde la bandeja.
  Revisar su historial y el horario entre las dos franjas. Mostrar el QR y comprobar que vence
  sin intervención. Revisar la lista de asistentes y registrar a mano a una persona sin cuenta.
  Comprobar que aparece como MANUAL y que el rol sin permiso `roles` no necesita el directorio.
- **Gestor de espacios.** Consultar la jornada partida y comprobar que no ofrece el intervalo
  de 12:00 a 14:00. Reservar para un tercero mediante correo institucional con una cuenta sin
  permiso `roles`. Aprobar y cancelar desde Gestión. Crear y quitar un bloqueo de prueba,
  comprobar que libera la franja y que un espacio con reservas futuras sugiere «Desactivar».

La primera petición puede tardar hasta un minuto si Render estaba dormido. La compilación
del APK y el recorrido en Render quedan pendientes.

## 8. Alineación con el portal web y Backend 2.2.0

El contrato de referencia es [OpenAPI 2.2.0](https://github.com/LibniT/BackEnd-Biblioteca/blob/develop/docs/schema.yml). La tabla histórica de §2 corresponde al inventario anterior a la integración.

| Método y ruta                                    | Uso en la app                                                                                                                                                                       |
| ------------------------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `GET /config/rules/`                             | Lee `cancel_min_hours` para reservas y capacitaciones aprobadas. Es público.                                                                                                        |
| `POST /spaces/reservations/{request_id}/cancel/` | Usa el id de Mis solicitudes. La reserva pendiente se puede cancelar antes del inicio y la aprobada hasta el plazo general. Envía `reason` si la persona lo indica.                 |
| `POST /trainings/requests/{id}/cancel/`          | La capacitación pendiente o con fecha propuesta admite cancelación en cualquier momento. La aprobada está sujeta al plazo general. El motivo es obligatorio.                        |
| `POST /tablets/loans/{id}/cancel/`               | Usa el id del préstamo de `GET /tablets/loans/`; se relaciona con Mis solicitudes mediante `request_id`. Solo admite préstamos reservados antes de empezar y el motivo es opcional. |
| `GET /tablets/incidents/`                        | Inventario → Incidencias. Lista paginada, con filtros `type`, `from` y `to`. Requiere `tablets.manage_loans` en Django (permiso `tablets` en la app).                               |
| `POST /notifications/me/read-all/`               | Marca todos los avisos de la sesión como leídos y devuelve `{updated}`. La app actualiza la lista y el contador.                                                                    |
| `GET /statistics/summary/`                       | Añade tasa de finalización, cancelaciones y rechazos desde `by_status`, y asistentes desde `attendees_by_service`. Se conserva el desglose agregado por tipo de usuario.            |

El resumen no incluye un ranking de personas. Por eso, «Usuarios más frecuentes» se oculta
con la API. El CSV conserva el detalle de `GET /statistics/export/?format=csv` y agrega los
indicadores del resumen. XLSX y PDF se descargan del Backend con los filtros de la pantalla.
En modo de prueba, CSV y PDF se generan en la app.

El texto del endpoint de reservas describe el motivo como opcional. El esquema compartido
`ReservationAction` lo describe como obligatorio para cancelar. La implementación
`cancel_own_reservation` del Backend 2.2.0 aplica un motivo por defecto para cancelación propia.
La app sigue esa ruta específica. El plazo general no se aplica al préstamo de tablet, cuya
regla propia exige cancelar antes del inicio de la franja. El contrato no define un historial
de solicitudes ni un registro de uso para la lectura de notificaciones.

Con el perfil de demostración, verifica la notificación, el historial y el registro de uso
tras cancelar cada servicio, y que desaparezcan del calendario los eventos cancelados.
En la API, verifica también una solicitud fuera de plazo, el contador de notificaciones y
los dos archivos exportados con un rango que incluya asistentes.

## 9. Backend 2.2.0: firma, búsqueda de personas y tablets

### 9.1 Firma del personal y constancia

El OpenAPI de Render declara `signature` en `Profile` y en el esquema multipart de
`PATCH /me/`. El esquema publicado para JSON omite ese campo. La app ya envía
`{signature: {path, width, height, signed_at}}` o `{signature: null}` en JSON y
muestra «Mi firma» para el personal cuando el perfil incluye el campo.

La constancia lee `delivery.responsible_signature` y
`return_record.responsible_signature`. El OpenAPI desplegado omite ambos campos.
Con una respuesta simulada que contiene las dos firmas se comprobó que aparecen
como trazos en los recuadros de entrega y devolución.

La consulta sin sesión a `GET /me/` en Render devolvió 401. Falta probar con
una cuenta autorizada del personal y un préstamo de prueba: abrir «Mi firma»,
guardar un trazo, volver a cargar el perfil y verificar que persiste. Después,
abrir la constancia de un préstamo entregado y devuelto con firma registrada y
comprobar que trae los trazos de cada operación. Conviene que Backend refleje en
OpenAPI los campos que acepta y devuelve en estos flujos.

### 9.2 Búsqueda de personas en Gestión

«Reservar para un tercero» y «Registrar a mano → Con cuenta» consultan
`GET /users/lookup/?search=…&page=…&page_size=10` a partir de tres caracteres
y tras 300 ms sin escribir. El Backend busca cuentas activas por nombres,
apellidos, correo o identificación. Cada resultado trae `id`, `full_name`,
`email` y `user_type`; la app muestra nombre y correo y permite pedir otra
página. El contrato concede búsqueda a los roles operativos descritos por
el endpoint. Si Render responde 403, la reserva permite escribir el correo
institucional y la asistencia usa el formulario sin cuenta. Para otros errores,
el selector muestra Reintentar.

La reserva envía `requester_email`; la asistencia con cuenta envía
`{user: id}` a `POST /attendance/{request_id}/manual/`. Con datos de prueba,
la búsqueda usa el directorio activo de la sesión de demostración. La reserva
conserva notificación, historial y uso. La asistencia manual queda en la lista
de la sesión y en el registro de uso. Si corresponde a una cuenta, también
genera una notificación.

Para reproducirlo en el APK, busca una cuenta por nombre o correo como gestor
de espacios y úsala en la reserva. Como facilitador, abre una sesión y
registra a esa persona con «Con cuenta»; verifica que figura como manual.
Con una respuesta 403 del buscador, comprueba que el formulario correspondiente
permite continuar por correo o sin cuenta.

### 9.3 Disponibilidad de tablets

`GET /tablets/availability/` declara `total` para el día y mantiene
`slots[].available` como las unidades libres por franja. La app conserva un
total explícito de cero y usa el mayor número de unidades libres del día
cuando el campo falta o llega como `null`. Se comprobó la traducción con
respuestas simuladas para los casos de total informado, cero y campo ausente.

## 10. Exportación, estados de carga y gráficas

El esquema 2.2.0 de Render admite `format=xlsx|pdf|csv` y los mismos filtros del resumen.
La app usa el cliente HTTP con JWT, guarda los binarios en la caché con Expo FileSystem y
comparte con Expo Sharing. XLSX usa
`application/vnd.openxmlformats-officedocument.spreadsheetml.sheet` y PDF usa
`application/pdf`. El esquema desplegado enumera PDF como formato, pero omite su MIME
en la respuesta 200. El exportador de la rama `develop` sí declara y devuelve ese MIME.
El CSV conserva el detalle del Backend y agrega las cifras del resumen.

### Respaldos retirados en modo API

- **Fotos de Inicio.** Una lista vacía o una consulta fallida muestra la bienvenida con Upecito.
  Las fotos del APK se usan en los datos simulados.
- **Condiciones de tablets.** El 404 se puede reintentar. Un texto vacío indica que faltan
  las condiciones y bloquea el formulario. Se muestra la fecha solo si el portal la entrega.
- **Autoarchivo y DSpace.** La guía nula muestra el aviso del servidor y el texto libre se
  conserva cuando el portal lo publica. Se usa `repository_url` para abrir y buscar en DSpace.
- **Koha.** La URL pública se toma de `/portal/koha-opac/`. Una URL nula muestra el aviso
  del portal y una consulta fallida se puede reintentar.
- **Plazos y configuración.** Los públicos salen de `/config/rules/`. Los de administración
  salen de `/config/parameters/` para quien tiene permiso. Las reglas internas sin valor
  publicado quedan sin completar. El servidor valida las restricciones que la app no conoce.
  Los textos automáticos del Backend pertenecen a sus plantillas.
- **Indicadores de tablets.** Con API, las horas de referencia se leen del resumen. El
  valor de demostración solo se usa al calcular estadísticas simuladas.

Las preferencias de tipo de gráfica quedan en el almacenamiento local, con una clave por
tarjeta. Las gráficas usan los datos de los indicadores existentes y conservan sus valores
en texto. Durante la carga, `Esqueleto` conserva el aviso de servidor lento.

## 11. Categoría del motivo en Backend 2.4.0

Los diálogos del personal requieren una categoría antes del motivo escrito. Envían el código
en `reason_category` junto con `reason` a los endpoints de gestión.

| Lista                                                       | Formularios del personal                           |
| ----------------------------------------------------------- | -------------------------------------------------- |
| Rechazo (7 códigos)                                         | Rechazar asesoría, reserva o capacitación          |
| Cancelación (8 códigos, incluye `CANCELLED_BY_USER`)        | Cancelar asesoría, reserva o capacitación          |
| Cancelación de tablets (9 códigos, incluye `NOT_PICKED_UP`) | Cancelar un préstamo desde Inventario o su detalle |

Las cancelaciones de la comunidad siguen usando sus propias rutas. Con datos de demostración,
el historial muestra la etiqueta de la categoría junto al motivo escrito.

## 12. Exportación a Power BI (Backend 2.4.0)

`GET /api/v1/statistics/powerbi/` requiere el permiso `statistics.view_reports` y devuelve
`application/zip` con los 12 CSV. Los parámetros `from` y `to` son opcionales, usan
`AAAA-MM-DD` y los dos días se incluyen. Si falta `from`, se exporta desde la primera
solicitud. Si falta `to`, se exporta hasta hoy.

El rango usa la fecha en que se hizo la solicitud en hora de Bogotá. Por eso los totales
pueden diferir de los de la pantalla de Estadísticas, que usa la fecha del servicio.
El diálogo abre sus propios selectores de fechas vacíos. La exportación requiere conexión y
carece de datos de demostración.

El nombre del ZIP se lee de `Content-Disposition`. Si CORS impide leer el encabezado en
la web, el nombre alternativo es `BiblioUPC_Exportacion_<hoy>.zip`.

| Estado | Motivo                                             |
| ------ | -------------------------------------------------- |
| 400    | Fecha inválida o fecha final anterior a la inicial |
| 403    | La cuenta carece del permiso de exportación        |
| 503    | Falta configurar la exportación en el servidor     |

El diálogo muestra el mensaje que devuelve el servidor. Si el 503 llega sin detalle útil,
muestra «La exportación a Power BI no está configurada en el servidor.».
