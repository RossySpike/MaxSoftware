# Aceptación — Hub de Aplicaciones Max Software (Capa 1)

Fecha de preparación: **2026-12-16**  
Alcance: portal estático `portal/` de la **Suite Integrada Max Software — Espacio del Paralegal**, sus pruebas locales y la documentación de operación y accesibilidad asociada.  
Referencias: `openspec/changes/construir-hub-aplicaciones/design.md`, `openspec/changes/construir-hub-aplicaciones/tasks.md`, `portal/README.md`, `docs/validacion-prompts.md`, `docs/auditoria-accesibilidad.md` y `tests/`.

## 1. Estado general

La implementación del portal (Capa 1), la cobertura de pruebas locales y la documentación asociada quedan verificadas en esta ronda (2026-12-16). Los resultados exactos de la ejecución final de la suite unitaria, la suite E2E, la validación de la especificación y la comprobación de copia aislada están registrados en la sección 3.

**La aceptación final está bloqueada.** No se otorga aceptación definitiva mientras permanezcan abiertos:

- La validación real de los cinco prompts en Prudencia.ai: las cinco plantillas de `portal/content.js` siguen en `status: 'respaldo'`, con `validatedBy`, `validatedAt` y `evidence` nulos (`docs/validacion-prompts.md`).
- Las pruebas manuales externas (Windows/macOS, Chrome/Firefox, impresión A4, contraste con analizador y WebKit/Safari).
- La configuración y verificación de las siete URLs `https` reales de demostración.
- Las pruebas con usuarios y la corrección de sus hallazgos.
- El ensayo de 15 minutos, la copia de rollback y el smoke test correspondientes.
- La trazabilidad completa sin fallos abiertos (condicionada por los bloqueos externos y de contenido).

Este documento no inventa fechas de validación, responsables, salidas, métricas de usuarios ni resultados de pruebas no ejecutadas.

## 2. Entorno de verificación y comandos conocidos

| Elemento | Versión / valor |
|---|---|
| Sistema de ejecución | Linux, navegadores en modo headless |
| Node.js | v22.14.0 |
| Playwright | 1.66.0 |
| Chromium | Chrome for Testing 160.0.8195.19 (proyecto `chromium`) |
| Firefox | Mozilla Firefox 162.0 (proyecto `firefox`) |
| Viewport móvil | 360 × 740 px (proyecto `mobile-cliente`, vista del Cliente) |
| Motor de análisis de accesibilidad | `axe-core` 4.14.1 mediante `@axe-core/playwright` |
| WebKit/Safari | No lanzable en este entorno por dependencias del sistema pendientes (`libgtk-4-1`, `libicu74`, entre otras que requieren instalación con `sudo`); ver tarea 10.5 |

Comandos ejecutados desde la raíz del proyecto en la verificación final:

- Pruebas unitarias: `npm run test:unit` (`node --test tests/core.test.cjs`).
- Pruebas E2E: `npm run test:e2e` (`playwright test`), con los proyectos `chromium`, `firefox` y `mobile-cliente` configurados en `playwright.config.js`. Incluye la nueva cobertura `tests/e2e/value-flow.spec.js` del flujo de valor.
- Validación de la especificación: `openspec validate construir-hub-aplicaciones --strict --no-interactive`.
- Comprobación de copia aislada de `portal/`: listado de archivos del paquete y apertura limpia de `portal/index.html` desde una copia aislada de la carpeta, verificando que no contiene pruebas, `node_modules`, artefactos de build ni recursos externos críticos.

## 3. Resultados de la ejecución final (2026-12-16)

> **Nota de registro.** Resultados consignados por el integrador tras la ejecución completa del 2026-12-16 en este entorno Linux headless. No se han fabricado resultados de pruebas no ejecutadas.

| Comprobación | Resultado (2026-12-16) | Observaciones |
|---|---|---|
| `npm run test:unit` | **16 aprobadas, 0 falladas** | `tests/core.test.cjs` (16 pruebas). |
| `npm run test:e2e` (global) | **150 aprobadas, 1 omitida; 151 en total** | Proyectos `chromium`, `firefox` y `mobile-cliente`. La omitida es la prueba de PDF A4 de `delivery-readiness.spec.js` en `firefox`, disponible solo en Chromium. Incluye las 3 pruebas nuevas de `value-flow.spec.js` en Chromium y Firefox. |
| `npm run test:e2e` — proyecto `chromium` | **75 aprobadas, 0 falladas** | Incluye `value-flow.spec.js` y la prueba de impresión PDF A4 de una página. |
| `npm run test:e2e` — proyecto `firefox` | **74 aprobadas, 1 omitida** | La prueba de PDF A4 se omite en Firefox por diseño (`test.skip` solo Chromium). |
| `npm run test:e2e` — proyecto `mobile-cliente` | **1 aprobada, 0 falladas** | `mobile-cliente.spec.js` en viewport 360 × 740 px. |
| `openspec validate construir-hub-aplicaciones --strict --no-interactive` | **Válido** | Salida: `Change 'construir-hub-aplicaciones' is valid`. |
| Copia aislada de `portal/` (tarea 10.7) | **Verificada** | Contiene solo `app.js`, `assets/logo.svg`, `config.js`, `content.js`, `core.js`, `index.html`, `README.md` y `styles.css`. Apertura limpia de `index.html` en copia aislada: perfil y `#value-overview` visibles, `#value-flow` visible con 7 pasos, tokens D10 computados, logo cargado y sin errores de consola. |

**Antecedente histórico (no es resultado de esta ronda).** La ejecución documentada del 2026-12-15 registró **16/16 pruebas unitarias aprobadas** y **144 pruebas E2E aprobadas con 1 omitida** (la prueba de impresión PDF A4 en Firefox, disponible solo en Chromium). Se cita únicamente como línea base anterior; no se presenta como resultado de la ejecución del 2026-12-16.

**Estado de aceptación final:** **NO SUPERADA — bloqueada** por los puntos de la sección 5, aunque la ejecución final de la suite y la copia aislada ya están registradas.

## 4. Matriz de trazabilidad por capacidades

La matriz relaciona cada una de las diez capacidades con su evidencia automatizada o documental y su estado real. El resultado numérico de la ejecución final quedó registrado en la sección 3; los estados «verificada por suite» describen la cobertura existente y no sustituyen las verificaciones externas pendientes.

| Capacidad | Evidencia de pruebas y documentación | Estado |
|---|---|---|
| `visual-identity` | `tests/e2e/shell.spec.js`, `tests/e2e/accessibility.spec.js`, `docs/auditoria-accesibilidad.md` y el sistema visual D10 de `portal/styles.css`. | Verificada por suite en lo automatizable; revisión manual externa de contraste/navegadores pendiente (11.3). |
| `profile-views` | `tests/core.test.cjs` (rutas y guardias), `tests/e2e/profile-views.spec.js`, `tests/e2e/routing.spec.js`, `tests/e2e/mobile-cliente.spec.js`, `tests/e2e/value-flow.spec.js`, `tests/e2e/accessibility.spec.js`. | Verificada por suite. |
| `process-guidance` | `tests/core.test.cjs` (catálogo y progreso), `tests/e2e/process-guidance.spec.js`, `tests/e2e/routing.spec.js`, `tests/e2e/value-flow.spec.js`, `tests/e2e/accessibility.spec.js`. | Verificada por suite. |
| `tool-links` | `tests/core.test.cjs` (validación de destinos), `tests/e2e/links.spec.js`, `tests/e2e/portability.spec.js`, `tests/e2e/privacy.spec.js`. | Verificada por suite con destinos de prueba; pendiente externa la configuración con las siete URLs `https` reales (11.2). |
| `case-naming` | `tests/core.test.cjs`, `tests/e2e/case-naming.spec.js`, `tests/e2e/accessibility.spec.js`, `tests/e2e/privacy.spec.js`. | Verificada por suite. |
| `prompt-library` | `tests/core.test.cjs` (integridad de plantillas), `tests/e2e/prompt-library.spec.js` (etiquetas y copia), `docs/validacion-prompts.md`, `docs/evidencia-prompts/LEEME.md`. | **Bloqueada por contenido:** interfaz y copia verificadas por suite; la validación real en Prudencia.ai (7.3–7.8) y la puerta de contenido (11.4) están pendientes. |
| `delivery-readiness` | `tests/core.test.cjs` (máquina de checklist), `tests/e2e/delivery-readiness.spec.js`, `tests/e2e/accessibility.spec.js`. | Verificada por suite (incluida impresión PDF A4 en Chromium); revisión manual de impresión en Chrome/Firefox y Windows/macOS pendiente (11.3). |
| `data-privacy` | `tests/core.test.cjs` (auditoría estática), `tests/e2e/privacy.spec.js`, `tests/e2e/portability.spec.js`, `tests/e2e/shell.spec.js`. | Verificada por suite. |
| `static-portability` | `tests/core.test.cjs`, `tests/e2e/portability.spec.js`, `tests/e2e/shell.spec.js`, `tests/e2e/mobile-cliente.spec.js`. | Verificada por suite en Chromium, Firefox y viewport móvil; pendiente externa la matriz WebKit/Safari (10.5) y la apertura manual en Windows/macOS (11.3). |
| `accessibility` | `tests/e2e/accessibility.spec.js`, `tests/e2e/value-flow.spec.js` (ausencia de controles nuevos, reflujo y foco preservados), `docs/auditoria-accesibilidad.md` y la actualización de la ronda 2026-12-16 sobre el flujo de valor estático. | Verificada por suite en Chromium y Firefox; pendiente externa WebKit/Safari (10.5), revisión manual en Windows/macOS y comprobación visual/impresión (11.3). |

El flujo de valor añadido en esta ronda (secciones estáticas `#value-overview` y `#value-flow`) queda cubierto por `tests/e2e/value-flow.spec.js` en las capacidades de vistas por perfil, guía de procesos y accesibilidad. El cierre de trazabilidad sin fallos abiertos (tarea 11.7) queda condicionado a los bloqueos de la sección 5.

## 5. Bloqueos y pendientes

| Tareas | Bloqueo o pendiente | Detalle verificado |
|---|---|---|
| 7.3–7.8 | Validación real de los cinco prompts en Prudencia.ai | Las plantillas `p1`, `p2`, `p3`, `p4` y `p7` siguen en `respaldo` con `validatedBy`, `validatedAt` y `evidence` nulos. No hay cuentas, entorno real de Prudencia.ai ni evidencia genuina de ejecución y verificación de citas. `docs/evidencia-prompts/LEEME.md` no es evidencia; la carpeta solo contiene ese archivo. El estado se documenta en `docs/validacion-prompts.md`. |
| 11.2 | URLs `https` reales del entorno de demostración | `portal/config.js` conserva las siete claves vacías; en la interfaz las acciones externas muestran «Pendiente de configuración». Falta sustituirlas por siete URLs `https` verificadas del caso ficticio y probar cada clave desde la interfaz. |
| 11.3 | Prueba manual externa | Pendiente la apertura por `file://` en Windows y macOS, la impresión en Chrome y Firefox al 100 % comprobando una sola página A4 y la revisión de contraste con analizador. No se ha ejecutado en este entorno Linux headless. |
| 11.4 | Puerta de contenido definitiva | Bloqueada mientras las cinco plantillas permanezcan en `respaldo`. No se declara superada ni se han fabricado metadatos de validación. |
| 11.5–11.6 | Prueba con usuarios y corrección de hallazgos | Pendiente la prueba con tres usuarios que representen Cliente, Asistente Legal y Abogado Supervisor sobre el caso ficticio, con registro de éxito, tiempo, errores, satisfacción y corrección de los dos hallazgos más graves. No se han inventado fechas, responsables, métricas ni resultados. |
| 11.7 | Trazabilidad completa sin fallos abiertos | La matriz de la sección 4 recoge la cobertura existente, pero el cierre está condicionado por 7.3–7.8, 10.5, 11.2–11.6 y 11.8. No se declara superada. |
| 11.8 | Ensayo de 15 minutos, copia de rollback y contingencia | Pendiente el cronometraje del recorrido de demostración, el smoke test de una copia previa de `portal/` para rollback y la comprobación de la contingencia (la variante A de `propuestas/03-tres-variantes-arquitectura.md` está documentada como alternativa). No ejecutado. |
| 10.5 | Matriz de navegadores y WebKit/Safari | WebKit no puede lanzarse en este entorno por dependencias del sistema pendientes (`libgtk-4-1`, `libicu74`, entre otras que requieren `sudo`). Chromium, Firefox y viewport móvil están cubiertos por Playwright; falta completar WebKit/Safari y registrar la matriz final. |

## 6. Limitaciones de alcance

- **Capa 1 estática:** el portal solo orienta, explica y enlaza. No tiene backend, API, base de datos, autenticación real ni control de acceso; la selección de perfil es una vista previa.
- **Sin almacenamiento persistente:** el estado de progreso, nomenclatura y checklist vive solo en memoria de la pestaña y se reinicia al recargar. No usa `localStorage`, `sessionStorage`, IndexedDB, cookies, Cache Storage ni Service Workers.
- **Sin datos de expedientes:** no almacena, transmite, carga ni procesa documentos, partes, materias, montos, fechas ni datos de clientes. El único dato personal opcional es el apellido escrito en el asistente de nomenclatura.
- **Sin clones de herramientas:** no implementa Kanban, calendario, explorador de carpetas, editor, chat, carga de archivos, visor ni ejecución de IA. Los permisos, la edición, la aprobación, la firma y la entrega oficial ocurren en CryptPad y Prudencia.ai.
- **Uso solo con caso ficticio:** la demostración debe realizarse con el caso ficticio aprobado; queda fuera de alcance el uso con datos de clientes reales.
- **Configuración vacía por defecto:** `portal/config.js` define exactamente siete claves vacías. Hasta configurar URLs `https` reales del entorno de demostración, las acciones externas muestran «Pendiente de configuración» con su motivo y no navegan. El contenido publicado en `portal/` es público e inspeccionable y no debe contener secretos.
- **Aprobación y firma fuera del portal:** la checklist manual de tres casillas es la que habilita la marca «Listo para abogado» en la sesión; no comprueba documentos, no emite el reporte oficial ni aprueba o firma por el abogado supervisor. La hoja imprimible no sustituye el reporte oficial de entrega ni la aprobación.
- **Cobertura automatizada limitada al entorno local:** la suite se ejecuta en Linux headless con Chromium, Firefox y viewport móvil. No sustituye la verificación manual en Windows/macOS, Safari/WebKit ni las pruebas con usuarios.

**Estado final de aceptación: NO SUPERADA — bloqueada por validación real de prompts, pruebas externas y ensayos pendientes.**
