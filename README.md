<div align="center">

# 📚 Biblioteca UPC · App móvil

**La biblioteca de la Universidad Popular del Cesar, en el bolsillo de toda la comunidad universitaria.**

<sub>La app se llama <b>BiblioUPC</b></sub>

<br/>

![Expo](https://img.shields.io/badge/Expo-SDK%2058-000020?logo=expo&logoColor=white)
![React Native](https://img.shields.io/badge/React%20Native-0.88-61DAFB?logo=react&logoColor=black)
![React](https://img.shields.io/badge/React-19.3-61DAFB?logo=react&logoColor=black)
![Plataformas](https://img.shields.io/badge/plataformas-Android%20(iOS%20pendiente)-006139)
![Release](https://img.shields.io/badge/Release-1.2.0-E5BC16)
![Backend](https://img.shields.io/badge/API-Django%202.3.0-092E20?logo=django&logoColor=white)

</div>

---

## 📖 Contenido

- [Sobre el proyecto](#-sobre-el-proyecto)
- [El problema](#-el-problema)
- [Nuestra propuesta](#-nuestra-propuesta)
- [¿Para quién es?](#-para-quién-es)
- [Funcionalidades](#-funcionalidades)
- [Planificación](#-planificación)
- [Estado del Release 1.2](#-estado-del-release-12)
- [Arquitectura](#️-arquitectura)
- [Stack tecnológico](#️-stack-tecnológico)
- [Cómo empezar](#-cómo-empezar)
- [Estructura del proyecto](#-estructura-del-proyecto)
- [Documentación](#-documentación)
- [Cómo trabajamos](#-cómo-trabajamos)
- [Equipo](#-equipo)

---

## 🎯 Sobre el proyecto

Este repositorio contiene la **aplicación móvil** del proyecto de aula de la asignatura **Sistemas de Información** (Ingeniería de Sistemas, 7.º semestre) de la **Universidad Popular del Cesar (UPC)**, en Valledupar, Colombia.

El proyecto general, **Sistema de Gestión de Servicios de Biblioteca Unicesar**, construye un portal de servicios para la Biblioteca de la UPC inspirado en el modelo **CRAI** (Centro de Recursos para el Aprendizaje y la Investigación). Lo desarrollan cinco equipos: Backend, Frontend, Análisis de datos, Diccionario de datos y **Móvil**, que es el que trabaja en este repositorio.

> [!NOTE]
> Este proyecto es un **primer paso hacia el modelo CRAI**, no un CRAI completo. Su objetivo es reunir y modernizar los servicios que hoy presta la biblioteca para que esa transición sea posible.

---

## 🧩 El problema

La Biblioteca de la UPC presta mucho más que libros: asesorías en normas APA y en el gestor bibliográfico Mendeley, capacitaciones, reserva de salas, préstamo de tablets y depósito de trabajos de grado. Pero la Dirección de la Biblioteca identificó cuatro problemas:

| | Problema | Consecuencia |
|---|---|---|
| 🧭 | **Información dispersa** | Los servicios están repartidos en distintas partes del portal institucional y el usuario debe buscarlos uno por uno. |
| 👀 | **Servicios poco conocidos** | Muchos estudiantes y docentes no saben que existen; hoy se dan a conocer solo en las charlas de inducción. |
| 📝 | **Solicitudes a mano, sin estadísticas** | El seguimiento es manual, así que la biblioteca no sabe con certeza quién usa qué servicio. |
| 📶 | **Internet inestable en los talleres** | En los talleres prácticos la conexión se cae o se pone lenta. |

---

## 💡 Nuestra propuesta

Una app para **Android e iPhone** que reúne los servicios de la biblioteca, le da al personal acceso rápido a la gestión desde el celular y complementa todo con lo que solo un teléfono puede hacer bien.

La app **no reemplaza** a las plataformas que ya funcionan: **Koha** sigue siendo el catálogo y los préstamos, y **DSpace** sigue siendo el Repositorio Institucional. La app las enlaza y se conecta a la misma API que usa el portal web, así que ambos muestran siempre la misma información.

### ¿Por qué una app si el portal web ya es responsive?

Porque la app hace cosas que una página web no puede hacer bien:

1. 🔔 **Avisa aunque esté cerrada**: notificaciones y recordatorios.
2. 📷 **Usa el teléfono a fondo**: cámara para códigos QR y de barras, y calendario del sistema.
3. 📴 **Funciona sin internet**: guías y material guardados en el dispositivo.
4. ⚡ **Pone la gestión a un toque**: el personal aprueba, administra y registra préstamos sin estar frente al computador.

---

## 👥 ¿Para quién es?

Para **toda la comunidad universitaria** y para el **personal de la biblioteca**. La app tiene dos vistas y tres tipos de usuario:

| Vista | Tipo de usuario | Quiénes | Acceso |
|---|---|---|---|
| 👥 **Comunidad** | 🌐 **Sin cuenta** | Visitantes e invitados | Servicios y horarios, catálogo, disponibilidad de espacios y guías. |
| 👥 **Comunidad** | 🎓 **Con cuenta institucional** | Estudiantes, docentes, administrativos y egresados | La misma vista, más bases de datos académicas, solicitudes, seguimiento, perfil y funciones plus. |
| 🛠️ **Personal** | 🔑 **Con cuenta institucional** | Administración y facilitadores de la biblioteca | Vista propia con la operación del día, la administración de los servicios y las funciones plus de gestión. |

---

## ✨ Funcionalidades

Cada funcionalidad se rastrea con su requerimiento (RF), caso de uso (CU) e historia de usuario (HU). En este proyecto la relación es uno a uno: **RF-14 ↔ CU-14 ↔ HU-14**. La columna *Iteración* indica en qué iteración del proyecto se construye.

### 👥 Vista de la comunidad

Visitantes y usuarios con cuenta ven la misma app; iniciar sesión desbloquea los servicios que necesitan identificación.

| Funcionalidad | RF / HU | Sin cuenta | Con cuenta | Iteración |
|---|---|:---:|:---:|:---:|
| Servicios de la biblioteca con descripción, público y horarios | 01 | ✅ | ✅ | 1 |
| Acceso al catálogo bibliográfico (Koha / OPAC) | 02 | ✅ | ✅ | 1 |
| Bases de datos y recursos académicos | 03 | — | ✅ | 1 |
| Inicio de sesión institucional y perfil | 05, 06 | — | ✅ | 1 |
| Disponibilidad de espacios (vista semanal y mensual) | 17 | ✅ | ✅ | 2 |
| Solicitud de reserva de espacios | 18 | — | ✅ | 2 |
| Asesorías: agendar, cancelar y reprogramar; la cita queda pendiente hasta que el personal la aprueba | 14 | — | ✅ | 3 |
| Disponibilidad y solicitud de tablets | 22 | — | ✅ | 3 |
| Mis solicitudes: estado e historial en un solo lugar | 08 | — | ✅ | 4 |
| Solicitud de capacitaciones | 10 | — | ✅ | 4 |
| Orientación para el depósito del trabajo de grado | 11 | — | ✅ | 4 |

### 🛠️ Vista del personal

Todo lo que la administración y los facilitadores hacen en el portal web también lo pueden hacer desde el celular, para resolver rápido cuando no están frente al computador.

**Operación del día**

| Funcionalidad | RF / HU | Iteración |
|---|---|:---:|
| Bandeja de reservas: aprobar, modificar, rechazar o reservar para terceros | 19 | 2 |
| Agenda del facilitador y resultado de cada cita | 15 | 3 |
| Registro de entrega y devolución de tablets | 23 | 3 |
| Bandeja de solicitudes de formación | 12 | 4 |
| Panel del día y estadísticas de uso | 26 | 4 |

**Administración**

| Funcionalidad | RF / HU | Iteración |
|---|---|:---:|
| Contenidos del portal: servicios y avisos | 04 | 1 |
| Parámetros generales: periodos, festivos y horarios | 28 | 1 |
| Catálogo de espacios | 16 | 2 |
| Bloqueos institucionales de espacios | 20 | 2 |
| Temas de asesoría y jornadas | 13 | 3 |
| Inventario de tablets | 21 | 3 |
| Líneas de formación | 09 | 4 |

### 🔁 Transversales

| Funcionalidad | RF / HU | Iteración |
|---|---|:---:|
| Vistas según el rol del usuario y asignación de roles | 07 | 1 |
| Notificaciones: el backend envía el correo y la app suma notificaciones push | 27 | 2 |
| Tratamiento de datos personales: la política de la UPC (Acuerdo 019 de 2020) y la autorización en el primer ingreso | Ley 1581 de 2012 | 1.1 |

El control de préstamos vencidos (HU-24) y el registro estadístico (HU-25) son procesos automáticos del backend; la app muestra sus resultados.

### ⭐ Funciones plus

Son el valor diferencial de la app frente al portal web.

| Función | Para quién | Problema que resuelve | Qué gana la biblioteca |
|---|---|---|---|
| 📷 **Registro de asistencia con QR** | Comunidad con cuenta y personal | La biblioteca sabe quién pidió un servicio, pero no quién asistió. | Estadísticas de uso real sin trabajo manual, y liberación de salas reservadas que nadie ocupa. |
| 📴 **Guías y material sin internet** | Toda la comunidad | El internet falla en los talleres prácticos. | Guías de APA, Mendeley, depósito de tesis y material de taller disponibles sin conexión. |
| 📅 **Mi calendario con recordatorios** | Comunidad con cuenta | Las citas olvidadas dejan franjas perdidas. | Cada asesoría, reserva o préstamo de tablet aparece en **Mi calendario**, dentro de la app, con recordatorios en el celular que se actualizan solos si la solicitud cambia. |
| 🏷️ **Préstamos con código de barras** | Personal | Registrar a mano la entrega y devolución de tablets es lento y propenso a errores. | El personal escanea el código del equipo con el celular y el préstamo queda registrado en segundos. |

Las tres primeras fueron aprobadas por la Dirección de la Biblioteca. La cuarta ya está en la app y espera la aprobación para etiquetar las tablets.

> [!IMPORTANT]
> Las funciones plus **no forman parte** de las 28 HU ni de los 103 SP del backlog general. Se estimarán como historias de usuario adicionales del equipo Móvil.

---

## 📅 Planificación

El proyecto general se planifica con **4 iteraciones de 8 días** (Planning Game), del **5 de octubre al 5 de noviembre de 2026**, para un total de **28 historias de usuario y 103 Story Points**. El equipo Móvil sigue el mismo calendario.

### Iteraciones

| # | Iteración | Fechas | HU | Velocidad | En la app |
|:---:|---|---|---|:---:|---|
| 1 | Portal, autenticación y configuración base | 5 – 12 oct | 01, 02, 03, 04, 05, 06, 07, 28 | 26 SP | **Comunidad:** inicio, catálogo, bases de datos, sesión y perfil. **Personal:** contenidos, parámetros y roles. |
| 2 | Espacios, reservas y notificaciones | 13 – 20 oct | 16, 17, 18, 19, 20, 27 | 26 SP | **Comunidad:** disponibilidad y reserva de espacios. **Personal:** bandeja de reservas, espacios y bloqueos. Notificaciones. |
| 3 | Asesorías y préstamo de tablets | 21 – 28 oct | 13, 14, 15, 21, 22, 23, 24 | 26 SP | **Comunidad:** asesorías y tablets. **Personal:** jornadas, agenda del facilitador, inventario, entrega y devolución. |
| 4 | Capacitaciones, seguimiento, estadísticas y Release 1.0 | 29 oct – 5 nov | 08, 09, 10, 11, 12, 25, 26 | 25 SP | **Comunidad:** Mis solicitudes, capacitaciones y autoarchivo. **Personal:** líneas de formación, bandeja de formación y panel del día. |
| | **Total** | **32 días** | **28 HU** | **103 SP** | **Release 1.0: 5 de noviembre de 2026** |

### Estimación

Los Story Points usan la escala de Fibonacci, con **1 SP ≈ 2 horas** de trabajo. Los SP del backlog cubren Backend y Frontend web.

| SP | Horas | Referencia |
|:---:|---|---|
| 1 | ≈ 2 h (≤ 3 h) | Enlace o redirección simple |
| 2 | ≈ 4 h (3,5 – 5 h) | Vista informativa o CRUD en el admin de Django |
| 3 | ≈ 6 h (5,5 – 8 h) | CRUD con validaciones o vista con varios casos |
| 5 | ≈ 10 h (9 – 13 h) | Flujo con estados, calendario o integración externa |
| 8 | ≈ 16 h (14 – 21 h) | Lógica compleja (generación de franjas recurrentes) |

<details>
<summary><b>📋 Backlog completo: 28 historias de usuario</b></summary>

<br/>

Prioridad: 1 = alta, 2 = media, 3 = baja. La columna *En la app* indica en qué vista aparece cada HU en este repositorio.

| HU | Historia | SP | Prioridad | Iteración | En la app |
|---|---|:---:|:---:|:---:|---|
| HU-01 | Consultar servicios del portal | 5 | 1 | 1 | 👥 Comunidad |
| HU-02 | Acceder al catálogo OPAC | 1 | 1 | 1 | 👥 Comunidad |
| HU-03 | Acceder a recursos académicos | 2 | 2 | 1 | 👥 Comunidad (con cuenta) |
| HU-04 | Gestionar contenidos del portal | 5 | 1 | 1 | 🛠️ Personal |
| HU-05 | Iniciar sesión institucional | 5 | 1 | 1 | 👥 Comunidad |
| HU-06 | Gestionar perfil de usuario | 2 | 2 | 1 | 👥 Comunidad (con cuenta) |
| HU-07 | Asignar roles y permisos | 3 | 1 | 1 | 🔁 Transversal |
| HU-08 | Consultar estado de solicitudes | 5 | 2 | 4 | 👥 Comunidad (con cuenta) |
| HU-09 | Gestionar líneas de formación | 2 | 2 | 4 | 🛠️ Personal |
| HU-10 | Solicitar capacitación | 3 | 1 | 4 | 👥 Comunidad (con cuenta) |
| HU-11 | Consultar orientación de autoarchivo | 2 | 2 | 4 | 👥 Comunidad (con cuenta) |
| HU-12 | Gestionar solicitudes de formación | 5 | 1 | 4 | 🛠️ Personal |
| HU-13 | Configurar asesorías y jornadas | 8 | 1 | 3 | 🛠️ Personal |
| HU-14 | Agendar / cancelar asesoría | 5 | 1 | 3 | 👥 Comunidad (con cuenta) |
| HU-15 | Consultar agenda del facilitador | 3 | 2 | 3 | 🛠️ Personal |
| HU-16 | Gestionar espacios | 3 | 1 | 2 | 🛠️ Personal |
| HU-17 | Consultar disponibilidad de espacios | 5 | 1 | 2 | 👥 Comunidad |
| HU-18 | Solicitar reserva de espacio | 5 | 1 | 2 | 👥 Comunidad (con cuenta) |
| HU-19 | Gestionar reservas | 5 | 1 | 2 | 🛠️ Personal |
| HU-20 | Bloquear espacios | 3 | 2 | 2 | 🛠️ Personal |
| HU-21 | Gestionar inventario de tablets | 2 | 1 | 3 | 🛠️ Personal |
| HU-22 | Solicitar préstamo de tablet | 3 | 1 | 3 | 👥 Comunidad (con cuenta) |
| HU-23 | Registrar entrega y devolución | 3 | 1 | 3 | 🛠️ Personal |
| HU-24 | Controlar préstamos vencidos | 2 | 2 | 3 | ⚙️ Backend |
| HU-25 | Registrar información estadística | 3 | 2 | 4 | ⚙️ Backend |
| HU-26 | Consultar y exportar estadísticas | 5 | 3 | 4 | 🛠️ Personal |
| HU-27 | Enviar notificaciones y recordatorios | 5 | 2 | 2 | 🔁 Transversal |
| HU-28 | Configurar parámetros generales | 3 | 1 | 1 | 🛠️ Personal |
| | **Total** | **103** | | | |

**En la app:** 12 HU de la comunidad, 12 del personal y 2 transversales. Las 2 restantes son procesos automáticos del backend cuyos resultados muestra la app.

</details>

---

## ✅ Estado del Release 1.2

La versión **1.2.0** conecta la app con el **Backend en Django** (API 2.3.0, en Render): los servicios, el portal, las solicitudes de la comunidad y la operación del personal usan los datos reales, los mismos que ve el portal web. **Historias del plan: 28 de 28**, más las funciones plus, probadas con el APK conectado (#327).

**Lo nuevo de la 1.2:**

| Función | Issues y PR |
|---|---|
| 🔌 La app conectada al Backend, módulo por módulo: sesión con renovación del token, portal, guías, notificaciones, parámetros, espacios, asesorías, capacitaciones, tablets, Mis solicitudes, personal, estadísticas y asistencia con QR | #318, #319, #321, #322, #231 |
| 🧭 Estados como los del Backend y la web («Finalizada») y lo que la web tenía y la app no | #325 |
| 🔗 Los enlaces de Koha y del repositorio salen del Backend | #326, #311 |
| 🦴 Esqueletos de carga y aviso de servidor lento; sin datos inventados cuando el Backend falla | #330 |
| 📈 Gráficas a elegir (dona, líneas o barras) y exportación en XLSX, PDF y CSV | #330 |
| 🔎 Búsqueda de personas para reservar a nombre de otro y registrar asistencia; total de tablets y firma del personal desde el Backend | #329 |
| 📄 Orientación de autoarchivo con el instructivo oficial de la biblioteca y su PDF | #331 |

<details>
<summary><b>Lo que trajo la 1.1</b> (26 de noviembre de 2026)</summary>

<br/>

| Función | Issues |
|---|---|
| 📝 Registro de cuentas, con sede, facultad y programa de listas, y la autorización de datos (Acuerdo 019) guardada en la cuenta | #203, #225, #294 |
| 🧾 Solicitudes por pasos (Solicitud · Tus datos · Términos), con los campos de los formatos de la biblioteca | #251 |
| 🗓️ Asesorías con fecha y hora que aprueba la biblioteca; la administración también las atiende | #216, #248 |
| ⭐ Calificar asesorías y capacitaciones | #254 |
| 📊 Dashboard del personal y estadísticas por pestañas, con CSV y PDF | #306, #307 |
| 📱 Tablet asignada al entregarla, por lista o escáner; se libera si no se recoge en 1 hora | #310 |
| ✍️ Constancia del préstamo con firma electrónica en la pantalla (o en papel), en PDF con código de verificación | #253, #310 |
| 📚 Guías en PDF, con enlace o escritas, que se leen sin conexión | #297, #303 |
| 🖼️ Fotos de Inicio y permisos adicionales por persona | #290, #296 |
| 🗂️ Gestión → Portal en tres grupos (Publicaciones, Servicios con Espacios, Configuración) | #313 |
| 🖊️ Firma del personal registrada una vez en **Perfil → Mi firma**, que sale sola en la constancia; la firma se hace en una ventana; textos legales en ventanas y ayudas en el registro | #317 |
| 🐣 Tutorial de Upecito en el primer ingreso | #261, #267 |

Además, se quitó el servicio «Préstamo de computadores», que no llegó a implementarse (#317).

</details>

### Limitaciones conocidas

- **El servidor descansa:** Render apaga el Backend cuando nadie lo usa; la primera carga puede tardar hasta un minuto. Antes de una demostración, abre `https://backend-biblioteca-njx5.onrender.com/api/v1/health/`.
- **Datos de la biblioteca por confirmar:** las tablets cargadas son de prueba (`TAB-001` a `TAB-004`), y los textos de servicios, espacios, temas, líneas y guías esperan la revisión de la bibliotecóloga.
- **Egresados:** el Backend todavía no tiene ese tipo de cuenta, así que no pueden registrarse.
- **Notificaciones:** los avisos de cada cambio llegan del Backend y se ven dentro de la app; los recordatorios son locales del celular. El push con la app cerrada queda para después.
- **Koha:** la disponibilidad de los ejemplares se ve en la ficha del libro; falta el acceso del personal (`KOHA_STAFF_URL`, #328) y la API de Koha (#165).
- **Solo Android:** ver [¿Y en iPhone?](#y-en-iphone).

### Lo que sigue

| Issue | Qué |
|---|---|
| #328 | Lo pendiente del Backend, el Frontend web y la biblioteca: Koha del personal, servidor despierto, tabla común de estados e indicadores, inventario real de tablets |
| #298 | Build de desarrollo (para lo que Expo Go no trae) |
| #165 | API de Koha para la disponibilidad de ejemplares (depende del ingeniero de Koha) |
| — | Cuentas de egresados y push desde el servidor, cuando el Backend los publique |

---

## 🏗️ Arquitectura

```mermaid
flowchart LR
    APP["📱 App móvil<br/>React Native + Expo"]
    WEB["💻 Portal web<br/>React"]
    API["🐍 API del proyecto<br/>Django"]
    DB[("🗄️ Base de datos")]
    KOHA["📚 Koha<br/>Catálogo OPAC"]
    DSPACE["🗂️ DSpace<br/>Repositorio Institucional"]

    APP -->|HTTPS / JSON| API
    WEB -->|HTTPS / JSON| API
    API --> DB
    APP -.->|enlace| KOHA
    APP -.->|búsqueda| DSPACE
```

- La app **no tiene base de datos propia**: consume la API del equipo de Backend (`https://backend-biblioteca-njx5.onrender.com/api/v1`, versión 2.3.0).
- Las pantallas **no llaman directamente al backend**: toda llamada pasa por `src/api`, y `src/api/backend/` traduce el contrato de cada módulo.
- Koha y DSpace se **enlazan**, no se duplican. Sus direcciones las publica el Backend.

---

## 🛠️ Stack tecnológico

| Pieza | Para qué |
|---|---|
| [Expo](https://expo.dev) SDK 58 (React Native 0.88, React 19.3) | Base del proyecto: un solo código para Android e iOS. Se usa SDK 58 porque es la versión de Expo Go en Play Store |
| [Expo Router](https://docs.expo.dev/router/introduction/) | Navegación basada en archivos (rutas en `src/app`) |
| [React Native Paper](https://callstack.github.io/react-native-paper/) | Componentes visuales con los colores de la UPC |
| [Zustand](https://zustand.docs.pmnd.rs/) | Estado global (sesión del usuario) |
| [TanStack Query](https://tanstack.com/query) | Consumo de la API: carga, errores y caché |
| [React Hook Form](https://react-hook-form.com/) + [Zod](https://zod.dev/) | Formularios con validación antes de enviar |
| expo-secure-store | Sesión guardada de forma cifrada |
| expo-notifications | Recordatorios en el celular (HU-27 y HU-30). El push desde el servidor queda para después |
| expo-image y expo-image-picker | Logos y fotos, y la foto de cada espacio (HU-16) |
| expo-web-browser | Catálogo, repositorio y bibliotecas en línea en el navegador integrado (HU-02 y HU-03) |
| expo-sharing y expo-print | Compartir las estadísticas en XLSX, PDF y CSV (HU-26) y la constancia del préstamo en PDF |
| react-native-svg | Las gráficas de las estadísticas y la firma electrónica |
| expo-camera | Escaneo de códigos QR y de barras *(funciones plus)* |
| react-native-qrcode-svg | El QR de asistencia que muestra el facilitador (HU-33) |
| expo-file-system | Guías y material sin conexión *(función plus)* |

> **Calendarios sin paquetes.** Las vistas de semana y de mes, y el selector de fecha, son componentes propios: así cada día dice en texto por qué no está disponible (festivo o sin atención, según los parámetros de HU-28), las celdas crecen con letra grande y todo usa el tema de la UPC. Mi calendario (HU-30) vive dentro de la app con recordatorios locales, en lugar de escribir en el calendario del celular: no pide permisos y se actualiza solo cuando una solicitud cambia.

---

## 🚀 Cómo empezar

### Requisitos

- [Node.js](https://nodejs.org/) 22 LTS (22.13 o superior)
- [Git](https://git-scm.com/) y [VS Code](https://code.visualstudio.com/)
- **Expo Go** en el celular (Android: Play Store), o un emulador de Android

### Instalación

```bash
git clone https://github.com/Marysa2006/biblioteca-upc-movil.git
cd biblioteca-upc-movil
npm ci
cp .env.example .env
npx expo start
```

El `.env.example` trae la URL del Backend en Render y los 19 módulos conectados (`EXPO_PUBLIC_API_MODULOS`). Para trabajar solo con datos de prueba, deja `EXPO_PUBLIC_API_MODULOS` vacío.

Escanea el código QR de la terminal con Expo Go. El celular y el computador deben estar en la misma red Wi-Fi; si la red no lo permite, usa `npx expo start --tunnel`. Para ver la app en el navegador: `npm run web`.

### Instalar el APK (Android)

Para usar la app sin Expo Go ni computador, instala uno de los dos APK del [Release v1.2.0](https://github.com/Marysa2006/biblioteca-upc-movil/releases/tag/v1.2.0):

| Archivo | Qué trae |
|---|---|
| `biblioupc-v1.2.0.apk` | **La app conectada** al Backend: se entra con la cuenta institucional y los datos son los reales |
| `biblioupc-v1.2.0-demo.apk` | **Demostración** con datos de prueba: se entra con los usuarios de abajo y lo que se crea se borra al cerrar la app |

1. Descarga el APK en el celular (o abre el enlace de un build más reciente en [expo.dev](https://expo.dev/accounts/biblioupc/projects/biblioteca-upc-movil/builds)) y toca **Install**.
2. Abre el `.apk` descargado. Si Android lo pide, permite instalar apps de esa fuente; si Play Protect avisa de una app no reconocida, elige **Más detalles → Instalar de todas formas**.

Los dos instalan la misma app, así que uno reemplaza al otro. Se instalan junto a Expo Go, sin reemplazarla.

### ¿Y en iPhone?

Por ahora la app se prueba y se entrega **solo en Android**. El código sirve igual para iPhone, pero probarlo en uno exige una cuenta de [Apple Developer](https://developer.apple.com/programs/) (99 USD al año):

- El APK solo se instala en Android.
- Con Expo SDK 58, Expo Go para iPhone no se descarga gratis: se compila con `npx eas-cli@latest go` y se instala por TestFlight, y las dos cosas necesitan esa cuenta.
- Publicar la app para iPhone también la necesita.

> **Pendiente:** consultar con la bibliotecóloga si el alcance queda solo en Android o si la biblioteca financia la cuenta de Apple Developer para habilitar iOS.

Mientras tanto, quien tenga iPhone revisa el diseño en el navegador con `npm run web`. Esa revisión no reemplaza la prueba en Android, porque el almacenamiento seguro, las notificaciones y la cámara no se comportan igual en la web; las pruebas de aceptación se hacen con el APK.

### Generar un APK nuevo

El proyecto es de la organización **biblioupc** en Expo; para lanzar builds hay que ser miembro.

```bash
npx eas-cli@latest login
npx eas-cli@latest build -p android --profile integracion   # la app conectada a Render
npx eas-cli@latest build -p android --profile preview       # la demostración, con datos de prueba
```

El build se hace en la nube (entre 10 y 30 minutos en la cola gratis) y al final la terminal muestra el enlace y el código QR. Como el `.env` no se sube, cada perfil de `eas.json` trae sus variables: `integracion`, la URL de Render y los 19 módulos; `preview`, solo `EXPO_PUBLIC_USAR_MOCKS=true`. La firma de Android la guarda Expo: no se sube al repositorio.

### Usuarios de prueba

En la app conectada se entra con la **cuenta institucional**: la comunidad la crea con **Regístrate**, y las del personal las habilita la administración de la biblioteca. Las credenciales de las cuentas de prueba de Render no van en el repositorio.

Los usuarios de esta tabla existen **solo con datos de prueba** (el APK de demostración o `EXPO_PUBLIC_API_MODULOS` vacío). Todos entran con la contraseña **`biblioteca123`**; en el campo de correo basta con el usuario (la app agrega `@unicesar.edu.co`).

| Usuario | Nombre | Tipo de usuario | Rol del personal | Entra a |
|---|---|---|---|---|
| `laura.perez` | Laura Pérez | Estudiante | — | 👥 Comunidad |
| `carlos.ramirez` | Carlos Ramírez | Docente | — | 👥 Comunidad |
| `ana.torres` | Ana Torres | Administrativo | Administración de la biblioteca | 🛠️ Personal |
| `julian.mendoza` | Julián Mendoza | Administrativo | Facilitador | 🛠️ Personal |
| `sofia.vargas` | Sofía Vargas | Administrativo | Gestor de espacios | 🛠️ Personal |
| `mateo.castro` | Mateo Castro | Egresado | — | 👥 Comunidad |

Para probar el rechazo de una cuenta inactiva (HU-05), entra con `pedro.gomez`.

**Roles del personal.** Un usuario tiene un **tipo** (estudiante, docente, administrativo o egresado; `visitante` es el valor cuando no hay sesión) y una lista de **roles del personal**, vacía para la comunidad. Sus permisos son la suma de los de sus roles:

| Rol | Identificador | Permisos |
|---|---|---|
| Administración de la biblioteca | `administrador` | Todos. Una sola persona (la bibliotecóloga); no se asigna desde la app. |
| Facilitador | `facilitador` | Asesorías y capacitaciones |
| Gestor de espacios | `gestor_espacios` | Catálogo de espacios y reservas |

El préstamo de tablets no tiene un rol aparte: lo maneja la administración de la biblioteca.

Viven en `src/types/usuarios.ts` y `src/utils/roles.ts`; los roles y permisos del Backend se traducen a estos en `src/api/backend/equivalencias.ts`.

### Comandos

| Comando | Para qué |
|---|---|
| `npx expo start` | Inicia la app en modo desarrollo |
| `npm run lint` | Revisa el estilo del código |
| `npm run typecheck` | Revisa los tipos de TypeScript |

Corre `npm run lint` y `npm run typecheck` antes de abrir un Pull Request.

---

## 📂 Estructura del proyecto

```
biblioteca-upc-movil/
├── src/
│   ├── app/                 # Rutas = pantallas (Expo Router). Aquí solo van rutas
│   │   ├── _layout.tsx      # Proveedores y navegación raíz
│   │   ├── login.tsx        # Inicio de sesión con correo institucional (HU-05)
│   │   ├── (comunidad)/     # Vista de la comunidad: /, /servicios, /catalogo, /solicitudes, /perfil
│   │   └── (personal)/      # Vista del personal: /panel, /bandeja, /equipo, /inventario
│   ├── api/                 # Integración · cliente HTTP, funciones por módulo, backend/ (adaptadores) y mocks/
│   ├── hooks/               # Integración · hooks de datos con TanStack Query
│   ├── store/               # Integración · sesión (Zustand + SecureStore)
│   ├── components/          # Frontend · ui/ (comunes) y una carpeta por módulo
│   ├── theme/               # Colores, espaciado y tema de la UPC (base compartida)
│   ├── types/               # Tipos compartidos (base compartida)
│   └── utils/               # Utilidades y constantes
├── assets/                  # Íconos e imágenes
└── .github/                 # Plantillas de PR e issues, y guardianes (CODEOWNERS)
```

### El patrón de cada pantalla

**pantalla → hook → función de API → mock**. Las pantallas nunca llaman a la API directamente. El ejemplo de referencia es la pantalla de inicio:

| Capa | Archivo de ejemplo | Quién la hace |
|---|---|---|
| Pantalla | `src/app/(comunidad)/index.tsx` | Frontend |
| Componente | `src/components/servicios/TarjetaServicio.tsx` | Frontend |
| Hook | `src/hooks/useServicios.ts` | Integración |
| Función de API | `src/api/servicios.ts` | Integración |
| Adaptador del Backend | `src/api/backend/servicios.ts` | Integración |
| Datos de prueba | `src/api/mocks/servicios.ts` | Integración |

`usaApi('servicios')` decide la fuente: la API cuando el módulo está en `EXPO_PUBLIC_API_MODULOS` (o con `EXPO_PUBLIC_USAR_MOCKS=false`), y los datos de prueba si no. La pantalla no cambia entre una y otra.

---

## 📚 Documentación

| Documento | Para qué |
|---|---|
| [Manual de usuario](docs/manual-usuario.md) | Cómo se usa la app: qué hace cada pantalla, con capturas. Es lo que se entrega a la biblioteca. |
| [Guía técnica](docs/guia-tecnica.md) | Cómo está hecha la app: arquitectura, datos, programación, especificaciones de diseño, cómo generar el APK y cómo publicar una versión. Para quien desarrolle, mantenga o integre. |
| [Integración con el Backend](docs/integracion-backend.md) | Cómo se conectó cada módulo con la API (versiones 2.1.0 a 2.3.0): rutas, campos, lo que adapta la app, lo que se pidió al Backend y lo que falta. Para quien mantenga la conexión con el servidor. |
| [Paleta de colores](docs/paleta-colores.md) | Los colores y la tipografía exactos, tomados del manual de identidad de la UPC. |
| [Spike de cámara](docs/spike-camara.md) | La prueba del escáner de códigos (HU-31 y HU-32). |

---

## 🤝 Cómo trabajamos

**Ramas**

- **`main`**: versión estable. Solo recibe el Pull Request de cierre de cada iteración, que se fusiona con *merge commit* y se etiqueta (`v0.1.0`, `v0.2.0`…).
- **`develop`**: rama principal del repositorio. Integra el trabajo de la iteración y solo recibe Pull Requests, que se fusionan con *squash*.
- **Ramas de trabajo**: nacen de `develop` actualizado y viven pocos días. Cada HU se trabaja en dos ramas, una por capa: datos (integración) y pantalla (frontend).

| Prefijo | Para qué | Ejemplo |
|---|---|---|
| `feature/` | Una capa de una HU | `feature/hu14-datos-agendar-asesoria`, `feature/hu14-ui-agendar-asesoria` |
| `fix/` | Corregir algo ya fusionado | `fix/hu18-validar-hora-fin` |
| `chore/` | Base, configuración o dependencias | `chore/tema-upc` |
| `docs/` | Documentación | `docs/guia-de-instalacion` |

**Commits y Pull Requests**

- Los commits siguen [Conventional Commits](https://www.conventionalcommits.org/es/v1.0.0/) con la HU como alcance: `feat(hu14): selector de franjas por semana`.
- El título del PR usa el mismo formato, porque se convierte en el commit que queda en `develop`.
- Cada PR enlaza su issue (`Closes #12`), necesita **una aprobación** y no se fusiona con conversaciones abiertas.
- Los cambios en la base compartida (`src/types`, `src/theme`, layouts de navegación, dependencias y configuración) necesitan la aprobación de un guardián (María García o Jorge León), definido en `.github/CODEOWNERS`.

**Ceremonias**

| Ceremonia | Cuándo | Duración |
|---|---|---|
| Planning | Inicio de cada iteración | 1 h |
| Daily | Cada día | 15 min |
| Review / Demo | Cierre de cada iteración | 2 h |
| Retrospectiva | Cierre de cada iteración | 2 h |

---

## 👨‍💻 Equipo

| Integrante | Rol | Pareja | GitHub |
|---|---|---|---|
| María García | Líder del equipo Móvil · Frontend móvil · Guardiana | Comunidad | [@Marysa2006](https://github.com/Marysa2006) |
| Jhon Gómez | Frontend móvil | Personal | [@JhonJ-G](https://github.com/JhonJ-G) |
| Jorge León | Backend / integración móvil · Guardián | Personal | [@PokerProgramming](https://github.com/PokerProgramming) |
| Rigoberto Márquez | Backend / integración móvil | Comunidad | [@RigoMarquez](https://github.com/RigoMarquez) |

Cada pareja construye una vista de la app: **Comunidad** (visitantes, estudiantes, docentes y administrativos) o **Personal** (administración y facilitadores de la biblioteca). Los guardianes aprueban los cambios en la base compartida.

---

## 🙏 Agradecimientos

A la **Dirección de la Biblioteca de la Universidad Popular del Cesar**, por abrirnos las puertas y compartir las necesidades reales de la biblioteca, y al docente de la asignatura **Sistemas de Información**.

---

<div align="center">

**Universidad Popular del Cesar** · Valledupar, Colombia · 2026

<sub>Proyecto académico. Licencia por definir con el docente.</sub>

</div>
