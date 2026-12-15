# Spec Delta

## Purpose

Garantiza que el hub permanezca fuera de la ruta de los datos del expediente: no recibe, transmite ni almacena contenido sensible, no realiza peticiones de red propias y no se presenta como un mecanismo de control de acceso.

## ADDED Requirements

### Requirement: Sin backend ni almacenamiento persistente
El portal MUST NOT tener backend, base de datos, autenticación ni API; MUST NOT usar cookies, `localStorage`, `sessionStorage`, IndexedDB, Cache Storage, Service Workers ni ninguna otra forma de almacenamiento persistente para datos del caso, progreso, checklist o nomenclatura. Su estado SHALL vivir únicamente en memoria y perderse al recargar o cerrar la pestaña.

#### Scenario: Recarga restablece todo el estado
- **WHEN** el usuario genera un código, marca procesos, completa la checklist y recarga la página
- **THEN** el portal vuelve a la selección de perfil y, al entrar de nuevo, no hay código, progreso, casillas ni marcas de listo recuperadas

#### Scenario: Inspección de almacenamiento del navegador
- **WHEN** se usa el portal completo y se inspeccionan cookies, `localStorage`, `sessionStorage`, IndexedDB, Cache Storage y Service Workers
- **THEN** no existe ninguna entrada creada por el portal ni ningún registro de Service Worker

### Requirement: Cero peticiones de red propias y sin rastreo
El portal MUST NOT realizar peticiones de red por iniciativa propia —incluidas `fetch`, XHR, WebSocket, EventSource, `sendBeacon`, balizas, analítica, telemetría, píxeles de seguimiento o carga de recursos de terceros—; las únicas solicitudes SHALL ser la carga de sus propios activos locales y la apertura de un destino externo cuando el usuario activa una acción.

#### Scenario: Carga inicial sin tráfico externo
- **WHEN** se carga el portal y se recorren todas las vistas y funciones locales sin activar acciones externas
- **THEN** la pestaña de red solo muestra solicitudes de activos del propio portal y ninguna solicitud a dominios de terceros ni a herramientas externas

#### Scenario: Sin analítica ni cookies
- **WHEN** se inspecciona el código y el tráfico del portal
- **THEN** no existen scripts de analítica, píxeles, identificadores de seguimiento, cookies ni encabezados que transmitan información a terceros

### Requirement: Direcciones y rutas sin datos del caso
Las rutas del portal SHALL usar únicamente segmentos fijos de navegación y MUST NOT contener en el hash, la ruta ni la cadena de consulta el código de caso, el apellido, el nombre de archivo, el progreso, la checklist ni ningún otro dato introducido por el usuario.

#### Scenario: Navegar después de introducir datos
- **WHEN** el usuario genera un código con apellido y recorre perfiles, etapas y checklist
- **THEN** la URL cambia solo entre rutas fijas y nunca incluye el código, el apellido, el nombre de archivo ni estados de la sesión

### Requirement: Captura mínima y ausencia de permisos sensibles
El portal MUST NOT solicitar archivos, cargar documentos, abrir cámaras o micrófonos, pedir ubicación, mostrar notificaciones, leer el portapapeles ni capturar datos de expediente; el único dato personal que puede recibir es el apellido escrito voluntariamente en el asistente de nomenclatura, y MUST NOT pedir partes, materia, montos, fechas ni documentos.

#### Scenario: Funciones locales sin permisos del navegador
- **WHEN** se usan todas las funciones del portal
- **THEN** el navegador no solicita permisos de cámara, micrófono, ubicación, notificaciones ni acceso de lectura al portapapeles, y no existe ningún control de carga o descarga de archivos

#### Scenario: Solo el apellido como dato personal opcional
- **WHEN** se revisan todos los campos de entrada del portal
- **THEN** el único campo de texto libre que admite un dato personal es el apellido del asistente de nomenclatura, y el resto de datos del expediente no se solicita en ninguna vista

### Requirement: La vista previa por perfil no es control de acceso
El portal SHALL declarar visiblemente que la selección de perfil es una vista previa y que los permisos reales se aplican en CryptPad y Prudencia.ai; su contenido estático es público e inspeccionable, por lo que MUST NOT almacenar contraseñas, tokens de API ni secretos, y los enlaces configurados SHALL limitarse al entorno de demostración con datos ficticios.

#### Scenario: Aviso explícito de no autenticación
- **WHEN** el usuario accede al espacio de trabajo o a la supervisión
- **THEN** la interfaz indica que el perfil es una vista previa y que los permisos reales se aplican en CryptPad y Prudencia.ai, sin sugerir que el portal autentica o autoriza

#### Scenario: Configuración sin secretos y con datos ficticios
- **WHEN** se revisan los archivos estáticos y la configuración antes de publicar
- **THEN** no hay contraseñas, tokens de API ni credenciales, y los datos de ejemplo y enlaces corresponden al caso ficticio de demostración, no a expedientes de clientes reales

### Requirement: Datos de demostración y minimización
Los valores de ejemplo del portal SHALL usar el caso ficticio `EXP-2026-001 / INSP-CCS-2026-4419 — María Elena Gómez vs Logística del Sur C.A.` únicamente como texto de ayuda o marcador de posición; MUST NOT precargarse como expediente real, y la interfaz MUST NOT mostrar nombres de partes, montos, fechas de vencimiento ni contenidos documentales como si fueran datos almacenados.

#### Scenario: Ejemplo sin apariencia de dato almacenado
- **WHEN** el usuario abre el espacio de trabajo por primera vez
- **THEN** el código de ejemplo solo aparece como marcador de posición o ayuda dentro del asistente de nomenclatura, y la cabecera muestra «Sin código de caso» sin nombres de partes, materias, montos ni fechas

#### Scenario: Salida limpia de la sesión demostrativa
- **WHEN** el usuario cierra o recarga la pestaña después de la demostración
- **THEN** no queda código, apellido, nombre de archivo, progreso ni checklist en el navegador
