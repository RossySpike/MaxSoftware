# Suite Integrada Max Software — Espacio del Paralegal

Portal estático de **Capa 1** del Hub de Aplicaciones Max Software. Orienta al Cliente, al Asistente Legal y al Abogado Supervisor, explica las tres etapas y los siete procesos de trabajo, genera propuestas de nomenclatura, permite copiar cinco plantillas de prompts y ofrece una checklist manual de entrega con hoja imprimible. El portal **solo orienta y enlaza**: las herramientas reales son **CryptPad** y **Prudencia.ai**.

> **Advertencia de uso demostrativo.** Este portal no almacena datos de expedientes, no tiene backend ni autenticación y no es un control de acceso. La selección de perfil es una vista previa: los permisos reales se aplican en CryptPad y Prudencia.ai. Úsalo únicamente con el caso ficticio de demostración y nunca con datos de clientes reales.

## 1. Cómo abrir el portal

No requiere instalación, compilación, servidor de aplicaciones ni conexión a internet para sus funciones locales.

1. Copia la carpeta `portal/` completa (incluidos `assets/` y `config.js`) a una carpeta local o a un alojamiento estático.
2. Abre `portal/index.html` con doble clic en Chrome, Edge o Firefox actuales, o publícala en cualquier subruta estática (por ejemplo, `https://ejemplo.test/max-software/portal/`).
3. La primera vista es la selección de perfil (`#/perfil`). Elige uno de los tres perfiles con su botón explícito.

- Todas las rutas internas usan `hash` con segmentos fijos (`#/perfil`, `#/cliente`, `#/espacio/admision`, `#/espacio/analisis`, `#/espacio/entrega`, `#/supervision`).
- Los recursos se cargan con rutas relativas (`./styles.css`, `./config.js`, `./content.js`, `./core.js`, `./app.js`, `./assets/logo.svg`) y scripts clásicos, sin módulos ES ni paso de build.
- Abrir desde `file://` o sin conexión mantiene operativas la selección de perfil, la navegación, el mapa del proceso, el progreso manual, la nomenclatura, la copia de prompts (con su alternativa local) y la checklist con impresión. Solo los destinos externos de CryptPad y Prudencia.ai dependen de la red.
- Al abrir `config.js` sin configurar (o si el objeto `window.MAX_HUB_CONFIG` falta), el portal carga sin errores y muestra «Pendiente de configuración» en las acciones externas.

El paquete de entrega `portal/` contiene únicamente los archivos de ejecución (`index.html`, `styles.css`, `config.js`, `content.js`, `core.js`, `app.js`, `assets/logo.svg`) y este `README.md`. Las pruebas y dependencias de desarrollo viven fuera de `portal/`, en la raíz del proyecto.

## 2. Frontera de datos y privacidad

- **Estado solo en memoria.** Progreso de procesos, nomenclatura, checklist y marca «Listo para abogado» viven únicamente en la sesión de la pestaña. Recargar o cerrar la pestaña reinicia todo y vuelve a la selección de perfil.
- **Sin almacenamiento ni cookies.** No se usan `localStorage`, `sessionStorage`, IndexedDB, Cache Storage, Service Workers, cookies ni ningún otro almacenamiento persistente.
- **Sin backend ni red propia.** No hay servidor, base de datos, API, `fetch`, XHR, WebSocket, `EventSource`, `sendBeacon`, analítica, telemetría ni píxeles. Las únicas solicitudes son los activos locales del portal y la apertura de un destino externo cuando el usuario pulsa una acción disponible.
- **Sin permisos sensibles.** No se leen archivos, no se carga ni descarga documentación, no se pide cámara, micrófono, ubicación ni notificaciones y el portapapeles nunca se lee; solo se escribe cuando el usuario pulsa un botón de copia.
- **Captura mínima.** El único dato personal opcional es el apellido que se escribe en el asistente de nomenclatura. El portal no pide partes, materia, montos, fechas ni documentos. Las salidas se pintan como texto plano (`textContent`), nunca como HTML interpretado.
- **Sin rastro en la URL.** El hash solo cambia entre rutas fijas; nunca contiene el código, el apellido, el nombre de archivo, el progreso ni la checklist.
- **Contenido estático público.** Todo lo publicado en `portal/` es inspeccionable. No incluyas contraseñas, tokens de API, credenciales ni enlaces privados. La vista previa por perfil **no autentica ni autoriza**: es solo una guía de uso.

## 3. Perfiles, vistas y alcance

La selección de perfil es una **vista previa sin autenticación ni control de acceso**. «Cambiar de perfil» fija el perfil activo en nulo, navega a `#/perfil` y conserva en memoria el estado de cada rol sin mezclarlo; una recarga reinicia todo. Al volver al Asistente Legal se restaura su última etapa y su estado de sesión.

La vista de selección incluye el resumen estático «Flujo de valor» (`#value-overview`) con las tres etapas y sus procesos, sin controles ni códigos internos visibles.

### Cliente (`#/cliente`)

- Título: «Solicitud de consulta legal».
- Acción única principal: «Iniciar Solicitud de Consulta Legal», conectada a la clave `formulario`. Abre el formulario de CryptPad en pestaña nueva con `rel="noopener noreferrer"`; si la clave no es válida, se muestra como no disponible con el texto «Pendiente de configuración» y su motivo, sin navegar.
- Textos de apoyo: «Complete su solicitud en el formulario seguro. No comparta datos por otro medio.» y «Al enviar el formulario, CryptPad le mostrará su comprobante de registro.»
- Deliberadamente fuera: procesos, prompts, nomenclatura, checklist, supervisión, estado de sesión y cualquier otro enlace aparte de «Cambiar de perfil».

### Asistente Legal (`#/espacio/admision`, `#/espacio/analisis`, `#/espacio/entrega`)

- Cabecera con marca, aviso de demostración, «Caso de trabajo: Sin código de caso» (o el código válido generado) con la acción «Generar código de caso» cuando falta, y «Cambiar de perfil».
- Aviso permanente: «Vista previa de perfil. Los permisos reales se aplican en CryptPad y Prudencia.ai.»
- Indicador `nav` con tres pasos libres (sin bloqueos por progreso): **Admisión y Expediente**, **Análisis Jurídico IA** y **Control y Entrega**.
- Debajo del indicador se muestra la barra estática «Flujo de valor» (`#value-flow`) en las tres etapas, con los siete procesos y el retorno del DOCX a `04_Borradores_Escritos`; no añade controles ni muestra códigos `P1`–`P7`.
- Mapa del proceso con los siete procesos agrupados por etapa; en escritorio ocupa una columna lateral de 260 px y en anchos menores es un bloque desplegable `<details>`. Un clic/Enter en un proceso salta a su tarjeta y mueve el foco a su encabezado.
- Las tarjetas se presentan en distribución 2 / 4 / 1 por etapa. En la etapa 1, debajo de P5 y P6, está el Asistente de nomenclatura. En la etapa 3, debajo de P7, está la sección «Control de calidad de entrega».
- Deliberadamente fuera: aprobación local del abogado, edición de documentos, generación de reportes oficiales, firma, notificaciones y cualquier herramienta clonada.

### Abogado Supervisor (`#/supervision`)

- Título: «Supervisión de expedientes».
- Tres tarjetas de acceso: «Tablero Kanban de Estados» (`kanban`), «Calendario de Plazos» (`calendario`) y «Carpeta 04_Borradores_Escritos» (`borradores`), todas con insignia de CryptPad.
- Aviso: «Vista de solo supervisión. La revisión y aprobación de los borradores se realizan en CryptPad y Prudencia.ai; este portal no aprueba ni notifica.»
- Deliberadamente fuera: checklist, prompts, nomenclatura, edición, aprobación, notificaciones y cualquier otro estado. Cada tarjeta se habilita o degrada de forma independiente según su clave.

## 4. Catálogo de etapas y procesos

El catálogo vive en `content.js`. Los códigos internos `P1`–`P7` solo sirven para la lógica y la nomenclatura; no se muestran en títulos, navegación ni botones (la excepción visible son las opciones del selector de proceso del asistente y el nombre de archivo generado).

### Flujo de valor

El portal muestra el recorrido operativo completo en dos secciones estáticas, de solo lectura, sin controles nuevos (sin enlaces, botones, formularios ni elementos enfocables):

- **Selección de perfil (`#value-overview`).** Resumen «De la solicitud a la entrega» con las tres etapas en orden: 1. Admisión y Expediente, 2. Análisis Jurídico IA y 3. Control y Entrega, cada una con sus procesos y herramientas.
- **Espacio de trabajo (`#value-flow`).** Barra «Recorrido completo» visible en las tres etapas del Asistente Legal: Admisión y registro del cliente → Gestión y organización del expediente → Análisis de la entrevista inicial → Cronología y resumen → Revisión formal de contratos → Redacción asistida de borradores → retorno del DOCX a `04_Borradores_Escritos` (CryptPad, gestión del expediente) → Control, seguimiento de plazos y entrega.

El orden real de los siete procesos es P5 → P6 → P1 → P2 → P3 → P4 → retorno a P6 → P7. El retorno del DOCX a `04_Borradores_Escritos` pertenece a la gestión del expediente (P6), no es un proceso adicional. La aprobación y la firma ocurren fuera del portal; la checklist manual de entrega es la que habilita la marca «Listo para abogado».

Estas secciones no muestran los códigos internos `P1`–`P7`: solo el asistente de nomenclatura los usa en las opciones del selector de proceso y en el nombre de archivo generado. Conservan los contrastes y tokens D10, las listas ordenadas accesibles y el reflujo del resto de la interfaz.

### Catálogo de etapas y procesos

| Etapa | Proceso | Título visible | Finalidad resumida | Herramienta |
|---|---|---|---|---|
| 1. Admisión y Expediente | P5 | Admisión y registro del cliente | Registra la solicitud y el consentimiento en el formulario cifrado de CryptPad. | CryptPad |
| 1. Admisión y Expediente | P6 | Gestión y organización del expediente | Organiza los recaudos y mantiene el Índice Maestro; muestra la estructura de referencia de cinco subcarpetas, sin crear ni modificar carpetas. | CryptPad |
| 2. Análisis Jurídico IA | P1 | Análisis de la entrevista inicial | Extrae partes, hechos, fechas y vacíos probatorios de la entrevista con cita por hecho. | Prudencia.ai |
| 2. Análisis Jurídico IA | P2 | Cronología y resumen | Ordena los hechos con cita a documento y página y sintetiza lo esencial. | Prudencia.ai |
| 2. Análisis Jurídico IA | P3 | Revisión formal de contratos | Detecta cláusulas omitidas, datos incompletos e inconsistencias formales. | Prudencia.ai |
| 2. Análisis Jurídico IA | P4 | Redacción asistida de borradores | Genera un borrador editable en DOCX con la plantilla institucional y marcas `[VERIFICAR]`. | Prudencia.ai |
| 3. Control y Entrega | P7 | Control, seguimiento de plazos y entrega | Da seguimiento al estado, vigila los plazos y consolida la entrega al abogado supervisor. | CryptPad y Prudencia.ai |

Textos de etapa:

1. **Admisión y Expediente** — «Registra la solicitud, consolida el código y organiza los recaudos.»
2. **Análisis Jurídico IA** — «Ejecuta los cuatro análisis en Prudencia.ai y verifica sus citas.»
3. **Control y Entrega** — «Da seguimiento, completa la checklist y marca el caso listo para abogado.»

Contenido específico de tarjetas:

- **P6**: la lista `01_Admision`, `02_Recaudos_Probatorios`, `03_Analisis_IA`, `04_Borradores_Escritos`, `05_Plantillas_Institucionales` es solo una referencia estática de la estructura en CryptPad; el portal no crea, renombra ni modifica carpetas.
- **P4**: al exportar el DOCX, el borrador se guarda en `04_Borradores_Escritos` desde la etapa Control y Entrega.
- **P7**: las alertas preventivas de 72 horas se configuran y revisan en el Calendario de CryptPad; el portal no calcula plazos.
- **P1–P4 y P7**: el detalle desplegable «Qué verificar» muestra la finalidad, la salida esperada, los puntos de verificación y el estado de la plantilla (respaldo o validada).
- **P1–P6**: control «Hecho en esta sesión». El avance es manual, se refleja en la píldora de estado y en los contadores por etapa, y no se sincroniza con CryptPad ni Prudencia.ai. P7 no tiene bandera propia: su estado lo determina la checklist de entrega.

El portal no implementa lógica de negocio: no hay Kanban, cuadrícula de calendario, explorador de carpetas, editor, chat, carga de archivos, visor ni ejecución de IA. Las etapas y pasos están siempre disponibles aunque no haya progreso.

## 5. Asistente de nomenclatura

Ubicado en la etapa 1, sección «Asistente de nomenclatura». Es un formulario local sin envío, con `autocomplete="off"` y listas cerradas.

| Campo | Valor por defecto | Regla |
|---|---|---|
| Año | Año actual del sistema | Cuatro dígitos; entero entre 2000 y 2100. |
| Correlativo | Vacío | Uno a tres dígitos; entero entre 1 y 999. |
| Apellido | Vacío | Se normaliza y debe quedar entre 1 y 40 caracteres `[A-Z0-9_]`. |
| Proceso | «Selecciona un proceso» | Uno de P1–P7. |
| Tipo de documento | «Selecciona el tipo» | `Acta`, `Ficha`, `Cronologia`, `Resumen`, `Contrato`, `BorradorEscrito`, `Reporte`, `Indice`. |
| Versión | `1` | Uno a tres dígitos; entero entre 1 y 999, sin ceros a la izquierda. |
| Extensión | «Selecciona la extensión» | `.docx` o `.pdf`. |

Etiquetas visibles con tilde o texto compuesto: `Cronologia` → «Cronología», `BorradorEscrito` → «Borrador de escrito», `Indice` → «Índice». El valor ASCII es el que se usa en el nombre de archivo.

**Normalización del apellido** (función pura, sin recortar el texto original): se descompone Unicode `NFD`, se eliminan diacríticos (Ñ→N, ü→u), se convierte a mayúsculas, cada secuencia de caracteres no alfanuméricos se convierte en `_`, se recortan los `_` exteriores y el resultado debe tener entre 1 y 40 caracteres `[A-Z0-9_]`. Un resultado vacío o demasiado largo invalida el campo; nunca se corrige en silencio.

**Salidas** (solo existen cuando todos los campos son válidos):

- `code` = `EXP-${año}-${correlativo con 3 dígitos}`. Ejemplo canónico: año 2026, correlativo 1, apellido «Gómez», proceso P4, tipo `BorradorEscrito`, extensión `.docx`, versión 1 → `EXP-2026-001`.
- `file` = `${code}_${proceso}_${tipoDocumento}_v${versión}${extensión}` → `EXP-2026-001_P4_BorradorEscrito_v1.docx`.
- `rootHint` = `${code} - ${apellidoNormalizado}` → `EXP-2026-001 - GOMEZ`. Es una referencia para CryptPad; el portal no crea carpetas.

La cabecera muestra como «Caso de trabajo» el código válido actual, o «Sin código de caso» si alguna entrada deja de ser válida. Los botones «Copiar código», «Copiar nombre de archivo» y «Copiar carpeta sugerida» usan `aria-disabled` mientras no hay salida válida (no se ocultan ni se deshabilitan de forma nativa). La copia intenta `navigator.clipboard.writeText` en contexto seguro y recurre a un `<textarea>` temporal con `execCommand('copy')`; si todo falla, anuncia el fallo y deja el texto seleccionable sin confirmar un éxito falso.

**Prudencia.ai genera el número de expediente oficial** en su página; el formulario de admisión de CryptPad lo consolida como registro. El código que genera el asistente de nomenclatura es una propuesta local normalizada; el portal no comprueba unicidad, no crea carpetas ni modifica el expediente.

## 6. Biblioteca de prompts y validación

El catálogo está en `content.js` (arreglo `PROMPTS`) y las instrucciones de uso aparecen en las tarjetas de P1–P4 y P7 de la etapa 2 y 3. Contiene exactamente cinco plantillas: `p1`, `p2`, `p3`, `p4` y `p7`.

Cada plantilla tiene: `id`, `process`, `version`, `title`, `status`, `validatedBy`, `validatedAt`, `evidence`, `whenToUse`, `expectedOutput`, `verify` (lista de puntos) y `text` (texto exacto que se copia). El botón «Copiar prompt» (en P7, «Copiar prompt de lista de verificación») copia únicamente `text`, sin título, metadatos, datos de sesión ni apertura de Prudencia.ai. Si el portapapeles falla, se muestra el texto completo seleccionable en la tarjeta y se anuncia el fallo. No se ejecuta IA ni se personaliza el prompt con datos del caso.

**Estado actual:** las cinco plantillas están en `status: 'respaldo'` con `validatedBy`, `validatedAt` y `evidence` nulos. La interfaz las etiqueta «Versión de respaldo» y «Pendiente de validar en Prudencia.ai». Los textos base están en el Anexo A de `openspec/changes/construir-hub-aplicaciones/design.md`.

### Protocolo de validación (Anexo B)

Por cada plantilla, con el caso ficticio y el entorno real de Prudencia.ai:

1. Ejecutar el texto tal como está en `content.js`, sin añadir instrucciones externas.
2. Guardar la evidencia en `docs/evidencia-prompts/` (fecha, responsable, versión de la plantilla, expediente de prueba, salida obtenida y verificación de que no inventa datos ni omite citas). El archivo `docs/evidencia-prompts/LEEME.md` es solo una marca de la carpeta y no constituye evidencia.
3. Revisar que la salida cumpla `expectedOutput` y que los puntos de `verify` sean comprobables.
4. Si se ajusta el texto, incrementar `version` y repetir la prueba.
5. Registrar en `docs/validacion-prompts.md`: `id`, `version`, `validatedBy`, `validatedAt` (ISO 8601) y `evidence` (ruta o identificador del archivo de evidencia).
6. Actualizar en `content.js` `status: 'validada'` junto con `validatedBy`, `validatedAt` y `evidence`; ejecutar la prueba de integridad de contenido (`npm run test:unit` desde la raíz del proyecto).

Sin los seis pasos, la plantilla permanece en `respaldo` y la puerta de contenido de la entrega no se supera. El procedimiento no cambia la estructura de los objetos de `PROMPTS` ni añade campos: solo actualiza `version`, `status` y los tres metadatos de validación.

Las plantillas no deben contener datos del caso (por ejemplo `EXP-2026-001`, apellidos ni nombres de partes) ni códigos técnicos del SRS (`RF-`, `RNF-`, `ACT-`) ni el dominio incorrecto `prudencia.ia`.

## 7. Checklist de entrega, marca «Listo para abogado» e impresión

En la etapa 3, sección «Control de calidad de entrega», visible solo para el Asistente Legal:

- Frase de alcance: «Verificación manual del Asistente Legal. El portal no comprueba documentos ni envía el expediente.»
- Tres casillas manuales:
  1. «Citas verificadas contra los recaudos originales»
  2. «Formato DOCX/PDF preservado»
  3. «Archivo registrado en el Índice Maestro»
- Estado inicial: todas pendientes. El control «Marcar como listo para abogado» está `aria-disabled` mientras falte alguna casilla e indica cuántas faltan; al activarlo sin las tres casillas no ocurre nada y se anuncia el motivo.
- Con las tres casillas marcadas, «Marcar como listo para abogado» habilita la marca, actualiza la píldora de P7 a «Listo para abogado», el contador de la etapa 3 y la región en vivo. El estado de P7 deriva de esta marca; no existe una bandera separada de P7.
- Desmarcar cualquier casilla revoca automáticamente la marca; «Revocar marca» la retira sin cambiar las casillas. Marcar procesos P1–P6 no afecta la checklist.
- Nota visible: «La entrega, el cambio de estado oficial y la aprobación se realizan en CryptPad y Prudencia.ai.» El portal no entrega, no notifica y no aprueba.

**Cómo imprimir la checklist.** Pulsa «Imprimir checklist» en la etapa 3. La hoja se actualiza justo antes de abrir el diálogo de impresión del navegador y usa una hoja A4 vertical con márgenes de 16 mm, texto negro sobre blanco de 11–12 pt, sin sombras ni controles. Contiene el logotipo y el nombre completo, el título «Control de calidad de entrega», el caso de trabajo (o «Sin código de caso»), las tres casillas con estado escrito («☑ Marcada» / «☐ Sin marcar»), el estado («Pendiente» o «Listo para abogado»), el lema, el aviso de alcance demostrativo y la nota: «Este documento de control de la sesión no sustituye el reporte oficial de entrega ni la aprobación del abogado supervisor.»

- Cancelar el diálogo de impresión no altera el estado ni el foco.
- La hoja debe revisarse manualmente en Chrome y Firefox al 100 % para confirmar que cabe en una sola página A4.
- La hoja impresa **no sustituye** el reporte oficial de entrega ni la aprobación del abogado supervisor; esos actos ocurren fuera del portal.

## 8. Configuración: `portal/config.js`

`config.js` es el único lugar con URLs externas. Define `window.MAX_HUB_CONFIG` con exactamente siete claves. Por defecto todas están vacías:

| Clave | Uso en el portal |
|---|---|
| `formulario` | Formulario público de admisión en CryptPad (Cliente y P5). |
| `carpeta` | Carpeta raíz del expediente en CryptPad (P6). |
| `indice` | Índice Maestro en CryptPad (P6). |
| `kanban` | Tablero Kanban de Estados en CryptPad (P7 y Abogado Supervisor). |
| `calendario` | Calendario de plazos en CryptPad (P7 y Abogado Supervisor). |
| `borradores` | Carpeta `04_Borradores_Escritos` en CryptPad (P7 y Abogado Supervisor). |
| `prudencia` | Espacio de trabajo en Prudencia.ai (P1–P4, P7). |

### Validación de destinos

Cada valor debe ser una cadena de texto; se recortan los espacios exteriores y el resultado no puede superar los 2048 caracteres. Debe ser una URL absoluta parseable con protocolo `https:`, host no vacío y sin usuario ni contraseña (`username` y `password` vacíos). Se rechazan `http:`, `javascript:`, `data:`, rutas relativas, texto no parseable, cadenas vacías y valores no textuales. No se consulta DNS, certificado ni disponibilidad remota: la comprobación real del enlace se hace en el ensayo.

### Cómo configurar

1. Copia la URL `https` real y verificada de cada herramienta del entorno de demostración con datos ficticios.
2. Sustituye solo el valor de la clave correspondiente entre las comillas de `portal/config.js`, por ejemplo `formulario: "https://cryptpad.example.org/form/..."`.
3. Guarda el archivo y recarga el portal. No hace falta tocar `app.js`, `core.js` ni `content.js`: los destinos se leen de `window.MAX_HUB_CONFIG` en cada renderizado.
4. Verifica que cada acción abre la herramienta esperada en una pestaña nueva con `target="_blank"` y `rel="noopener noreferrer"`, sin añadir datos de sesión a la URL.
5. Deja vacías las claves que no tengas verificadas. Una clave vacía o inválida muestra «Pendiente de configuración» con su motivo accesible y no navega; las demás siguen funcionando.

- **«Pendiente de configuración»** significa que la clave está vacía o no supera la validación HTTPS. En la interfaz el motivo visible es siempre ese texto; el detalle técnico (`missing`, `invalid`, `insecure`) se reserva para pruebas y mantenimiento.
- No se ofrece ningún campo en la interfaz para editar la configuración.
- `config.js` es público: **no** incluyas contraseñas, tokens de API ni credenciales, y limita los destinos al entorno de demostración con el caso ficticio. El portal no incrusta destinos ni usa `window.open`, `location.href` ni `iframe`; tampoco los precarga, rastrea o consulta de forma remota.

## 9. Sustitución del logotipo

`portal/assets/logo.svg` es una **«M» geométrica modular provisional** con los colores de marca (fondo `#3E2723`, trazo `#B45309` y `#D97706`, detalle `#FAF8F5`). Se documenta como marcador de posición hasta disponer del logotipo oficial aprobado.

Para sustituirlo:

1. Coloca el logotipo oficial como SVG en `portal/assets/logo.svg` (misma ruta y nombre) o actualiza la referencia `./assets/logo.svg` en el `<img>` de la cabecera si cambias el nombre.
2. Mantén el recurso **local** (sin CDN ni fuentes remotas) y un `viewBox` escalable; el SVG puede ser cuadrado o apaisado siempre que se vea legible en la cabecera.
3. Conserva un texto alternativo útil: si el logotipo comunica la marca, usa `alt="Max Software"` o el nombre aprobado; si es decorativo por estar junto al nombre textual, usa `alt=""`.
4. Recarga el portal y comprueba en escritorio y móvil que el logo carga desde `file://` y desde una subruta, sin peticiones externas.

## 10. Qué no debe modificarse

- **Estructura de los datos de prompts:** los objetos de `PROMPTS` en `content.js` deben conservar todos sus campos y el texto exacto de `text`; los cambios de contenido siguen el protocolo del Anexo B y se reflejan en `docs/validacion-prompts.md`.
- **Reglas de nomenclatura:** rangos numéricos, listas cerradas, normalización del apellido, formatos de salida y uso de `textContent` no se alteran sin actualizar las pruebas y este documento.
- **Ausencia de almacenamiento y red propias:** no añadas `localStorage`, `sessionStorage`, IndexedDB, cookies, `fetch`, XHR, `sendBeacon`, Service Workers, analítica, iframes ni recursos remotos al runtime de `portal/`.
- **Rutas fijas por hash:** no se añaden segmentos variables ni datos del caso en la URL.
- **Listas de configuración:** no se agregan claves a `config.js` ni se exponen destinos en otros archivos; las siete claves son las únicas URLs externas.
- **Controles de seguridad y alcance:** no añadas backend, autenticación real, carga de archivos, edición de documentos, Kanban, calendario, visor, chat, ejecución de IA ni aprobación local del abogado. Esos elementos requerirían otra propuesta.
- **Avisos permanentes:** no elimines el aviso de demostración, el aviso de vista previa de perfil, la nota de que CryptPad es el registro oficial, la nota de que la hoja impresa no sustituye el reporte oficial ni la aprobación del abogado, ni el lema «La IA propone; el paralegal verifica; el abogado firma.».
- **Sin módulos ES ni build:** mantén scripts clásicos y rutas relativas para conservar la portabilidad estática.

## 11. Avisos legales, limitaciones y prerrequisitos operativos

### Limitaciones

- El portal **no es un control de acceso**: la selección de perfil y los avisos de vista previa son una guía. Los permisos, la autenticación y la protección real de los datos se gestionan en CryptPad y Prudencia.ai.
- El portal **no almacena, transmite ni procesa datos de expedientes**; los enlaces estáticos son públicos e inspeccionables.
- Los destinos externos requieren conexión y sesión válida en las herramientas reales; el portal no garantiza su disponibilidad ni su contenido.
- La comprobación de impresión en una página A4 y la revisión de contraste deben repetirse manualmente en Chrome y Firefox al 100 % cuando cambien estilos, contenido o el navegador.
- El uso con datos reales está fuera del alcance de esta entrega demostrativa.

### Prerrequisitos operativos (fuera del portal)

Antes de usar el portal en la demostración o el piloto, el equipo debe preparar en las herramientas reales:

1. **Caso piloto ficticio** cargado en CryptPad y Prudencia.ai, con datos de prueba aprobados y sin información de clientes reales.
2. **Estructura de carpetas en CryptPad:** carpeta raíz del expediente y subcarpetas `01_Admision`, `02_Recaudos_Probatorios`, `03_Analisis_IA`, `04_Borradores_Escritos` y `05_Plantillas_Institucionales`.
3. **Formulario de admisión** en CryptPad que consolide el código del caso y muestre el comprobante de registro.
4. **Índice Maestro** en CryptPad actualizado y coherente con los archivos.
5. **Tablero Kanban de Estados**, **Calendario de plazos** con alertas preventivas de 72 horas y **carpeta `04_Borradores_Escritos`** configurados en CryptPad.
6. **Espacio de trabajo en Prudencia.ai** con la base de conocimiento y la plantilla institucional cargadas, y los cinco prompts ejecutados y validados según el Anexo B.
7. **Siete URLs `https` reales y verificadas** del entorno de demostración para colocar en `config.js`, más los permisos de acceso correspondientes.
8. **Logotipo oficial aprobado** (si existe) para sustituir la «M» geométrica provisional.

La parametrización de CryptPad y Prudencia.ai es un prerrequisito operativo del equipo, no una funcionalidad que deba implementar el portal.
