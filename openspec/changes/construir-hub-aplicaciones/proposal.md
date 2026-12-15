# Proposal: Hub de Aplicaciones Max Software

## Why

La solución aprobada exige una Capa 1 que dé identidad, guíe los siete procesos y conduzca al usuario hacia las herramientas reales (CryptPad y Prudencia.ai) sin clonarlas ni convertirse en repositorio de datos. Las propuestas existentes (`03`, `04`, `06`, `07`) son valiosas pero heterogéneas: difieren en el rol que usa la checklist, omiten el prompt de entrega de P7, usan el dominio inexistente `prudencia.ia`, hablan de «código oficial» sin distinguir el sistema de registro y no definen criterios de aceptación verificables. Sin una línea base única, el equipo corre el riesgo de construir un portal que parezca un clon, almacene datos o falle ante el jurado.

## What Changes

- Se crea el cambio `construir-hub-aplicaciones`: un portal estático **Suite Integrada Max Software — Espacio del Paralegal**, abierto desde carpeta local o alojamiento estático, sin backend, sin build obligatorio y sin dependencias remotas.
- Se especifican diez capacidades: identidad visual, vistas por perfil, guía de procesos, enlaces a herramientas, nomenclatura, biblioteca de prompts, control de entrega, privacidad de datos, portabilidad estática y accesibilidad.
- El portal ofrece: selección de perfil (Cliente, Asistente Legal, Abogado Supervisor); espacio de trabajo con tres etapas y siete tarjetas de proceso; mapa del proceso; asistente de nomenclatura; cinco prompts (P1–P4 y P7); checklist de tres puntos con marca «Listo para abogado» e impresión; accesos profundos validados a CryptPad y Prudencia.ai.
- Se corrigen las inconsistencias de las propuestas previas: la checklist y la marca «Listo para abogado» corresponden al Asistente Legal; el abogado supervisa y aprueba fuera del portal; se añade el prompt de verificación de P7; el código generado es una propuesta que se consolida en CryptPad; los enlaces usan `https` y el nombre verificado `Prudencia.ai`.
- **BREAKING**: no aplica; el portal no existe todavía y no reemplaza ningún componente existente.

## Capabilities

### New Capabilities

- `visual-identity`: marca Max Software, paleta corporativa accesible, tipografía, tarjetas uniformes, lenguaje jurídico natural y avisos permanentes.
- `profile-views`: selección inicial de perfil, vista minimalista del Cliente, espacio del Asistente Legal, supervisión del Abogado y cambio de vista previa sin autenticación.
- `process-guidance`: tres etapas lineales, siete procesos exactos, mapa del proceso, acciones por tarjeta, progreso manual de sesión y contexto de caso mínimo.
- `tool-links`: configuración única de destinos, validación HTTPS, apertura segura en pestaña nueva, degradación por enlace no configurado y prohibición de incrustar o rastrear destinos.
- `case-naming`: asistente local de nomenclatura con entradas controladas, normalización, validación en vivo, copia fiable y aviso de que CryptPad es el registro oficial.
- `prompt-library`: cinco plantillas versionadas, validación trazable, copia exacta del prompt, criterios de salida y verificación, sin ejecución de IA.
- `delivery-readiness`: checklist manual de tres puntos, habilitación y revocación de «Listo para abogado», estado derivado de P7 y hoja imprimible de una página.
- `data-privacy`: frontera de datos, estado solo en memoria, cero almacenamiento y cero peticiones de red propias, salidas seguras y advertencia de que la vista por perfil no es control de acceso.
- `static-portability`: operación sin backend ni build desde `file://` y subrutas estáticas, navegación por hash, compatibilidad de navegadores y ausencia de dependencias externas críticas.
- `accessibility`: WCAG 2.2 AA, teclado y foco, semántica y landmarks, contraste, etiquetas y errores, regiones en vivo, reflujo, zoom, movimiento reducido y objetivos táctiles.

### Modified Capabilities

- Ninguna. El proyecto no contiene especificaciones previas en `openspec/specs/`.

## Impact

- **Entrega**: nueva carpeta `portal/` con `index.html`, `styles.css`, `app.js`, `config.js`, contenido local de prompts y catálogo, `assets/` y `README.md`. Sin servicios, bases de datos ni variables de entorno.
- **Procesos**: la parametrización de CryptPad y Prudencia.ai (caso piloto, carpetas, Kanban, calendario, base de conocimiento) es un prerrequisito operativo del equipo, no una funcionalidad del portal.
- **Dependencias de contenido**: URLs reales en `config.js`, logo oficial (o marca provisional aprobada), textos de los cinco prompts con evidencia de validación en Prudencia.ai.
- **Pruebas**: matriz de aceptación por escenario, pruebas unitarias de nomenclatura, configuración y estado, recorrido E2E con teclado y viewport móvil, auditoría de red/almacenamiento y revisión de contraste.
- **Fuera de alcance**: autenticación, control real de permisos, backend, IA, edición de documentos, Kanban, calendario, carpetas, formularios de admisión, carga de archivos, generación de reportes oficiales, firma digital, analítica y aprobación local del abogado.
