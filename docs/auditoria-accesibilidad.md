# Auditoría de accesibilidad — Portal Max Software

Fecha de auditoría: **2026-12-15**  
Alcance: las seis vistas del portal estático (`#/perfil`, `#/cliente`, `#/espacio/admision`, `#/espacio/analisis`, `#/espacio/entrega` y `#/supervision`), sus estados de error, checklist, portapapeles con fallo y adaptación responsive.  
Referencia: WCAG 2.2 nivel AA, diseño D10 y especificación `accessibility`.

## 1. Entorno y herramientas

| Elemento | Versión / valor |
|---|---|
| Node.js | v22.14.0 |
| Playwright | 1.66.0 |
| Chromium | Chrome for Testing 160.0.8195.19 (proyecto `chromium`) |
| Firefox | Mozilla Firefox 162.0 (proyecto `firefox`) |
| Viewport móvil | 360 × 740 px (proyecto `mobile-cliente`) |
| Motor de análisis | `axe-core` 4.14.1 mediante `@axe-core/playwright` |
| Etiquetas axe aplicadas | `wcag2a`, `wcag2aa`, `wcag21a`, `wcag21aa`, `wcag22aa` |
| Prueba automatizada | `tests/e2e/accessibility.spec.js` (11 pruebas) |
| Sistema de ejecución | Linux, navegadores en modo headless |

Resultado de la suite completa del 2026-12-15: **144 pruebas E2E aprobadas, 1 omitida** (la prueba de PDF A4 en Firefox, disponible solo en Chromium) y **16/16 pruebas unitarias aprobadas**. `accessibility.spec.js` pasa íntegra en Chromium y Firefox.

Limitación de la matriz: WebKit no pudo lanzarse en este entorno porque faltan dependencias del sistema (`libgtk-4-1`, `libicu74`, entre otras) que requieren instalación con `sudo`. La revisión manual en Safari, Edge, Windows y macOS queda pendiente y se registra como bloqueo en `docs/aceptacion.md`.

## 2. Resultado de axe-core

Se ejecutó axe-core en las seis vistas con configuración válida y se repitió el análisis con detalle de nodos el 2026-12-15:

| Vista | Violaciones | Graves/críticas | Comprobaciones superadas | Incompletas (revisión manual) |
|---|---|---|---|---|
| Perfil (`#/perfil`) | 0 | 0 | 21 | 1 nodo de contraste |
| Cliente (`#/cliente`) | 0 | 0 | 22 | 2 nodos de contraste |
| Admisión (`#/espacio/admision`) | 0 | 0 | 29 | 5 nodos de contraste |
| Análisis (`#/espacio/analisis`) | 0 | 0 | 27 | 5 nodos de contraste |
| Entrega (`#/espacio/entrega`) | 0 | 0 | 27 | 5 nodos de contraste |
| Supervisión (`#/supervision`) | 0 | 0 | 22 | 2 nodos de contraste |

- **Violaciones graves o críticas: 0.** La prueba automatizada falla si aparece cualquier violación con impacto `serious` o `critical` en cualquiera de las seis vistas.
- **Estado tras la corrección H-A11Y-01:** no quedan incompletas de `aria-prohibited-attr`. Las 20 incompletas de `color-contrast` restantes no son incumplimientos: axe no puede determinar el fondo de los textos de la cabecera por el pseudo-elemento decorativo `.app-header::before` (barra superior de 4 px con degradado). Todas ellas se cerraron con cálculo manual de contraste (sección 3).

## 3. Contraste de la paleta (cálculo manual)

Ratios calculados con la luminancia relativa WCAG 2.2 a partir de los tokens de `portal/styles.css`:

| Combinación | Ratio | Uso y criterio |
|---|---|---|
| `#3E2723` sobre `#FFFFFF` | **13.82:1** | Texto principal sobre tarjetas y superficies. AA/AAA para texto normal. |
| `#3E2723` sobre `#FAF8F5` | **13.04:1** | Texto principal sobre fondo crema. AA/AAA. |
| `#6B5B52` sobre `#FFFFFF` | **6.47:1** | Texto secundario sobre blanco. AA/AAA. |
| `#6B5B52` sobre `#FAF8F5` | **6.11:1** | Texto secundario sobre crema. AA. |
| `#FFFFFF` sobre `#B45309` | **5.02:1** | Texto de acción primaria (`--color-amber-dark`). AA. |
| `#B45309` sobre `#FFFFFF` | **5.02:1** | Enlaces y texto normal en ámbar oscuro. AA. |
| `#B45309` sobre `#FAF8F5` | **4.74:1** | Enlaces y texto normal en ámbar oscuro sobre crema. AA. |
| `#FFFFFF` sobre `#92400E` | **7.09:1** | Hover/active de acción primaria. AA/AAA. |
| `#2F6B4F` sobre `#FFFFFF` | **6.29:1** | Estado «Hecho» / «Listo para abogado» sobre blanco. AA. |
| `#2F6B4F` sobre `#FAF8F5` | **5.94:1** | Estado de éxito sobre crema. AA. |
| `#9B2C2C` sobre `#FFFFFF` | **7.53:1** | Errores sobre blanco. AA/AAA. |
| `#3E2723` sobre `#FAF8F5` / `#FFFFFF` | **13.04:1 / 13.82:1** | Color del anillo de foco (no textual, umbral 3:1). |
| `#D97706` sobre `#FFFFFF` | **3.19:1** | Ámbar de acento: **no** se usa como texto normal. Reservado a iconos, bordes decorativos y texto grande (≥24 px, o ≥18,66 px en negrita), donde el umbral de 3:1 se cumple; también se usa en la barra decorativa superior. |

Conclusión: todo texto normal y todo elemento de interfaz cumple el umbral AA de 4.5:1 (texto) o 3:1 (componentes no textuales y foco). El único token con ratio inferior a 4.5:1 es `#D97706`, restringido por diseño a usos gráficos o texto grande.

## 4. Teclado, foco y semántica

Evidencia automatizada en `tests/e2e/accessibility.spec.js`, aprobada en Chromium y Firefox:

- **Estructura semántica (6 vistas):** `lang="es-VE"`, un único `h1` por vista, jerarquía de encabezados sin saltos, regiones `header`, `nav`, `main#contenido[tabindex="-1"]` y `footer`; las seis vistas tienen `document.title` distinto y los `nav` tienen nombre accesible. Las tres etapas comparten el `h1` «Espacio de trabajo» y cada una tiene su propio `h2` de etapa; por eso hay 4 textos `h1` distintos en 6 vistas y exactamente un `h1` por vista.
- **Saltar al contenido:** es el primer elemento enfocable del DOM y el primer control que recibe Tab en la carga inicial; mide al menos 44 px de alto; Enter lleva el foco a `main#contenido` sin modificar el hash. En las demás vistas se verificó que el enlace es el primero en orden de tabulación y que activarlo mueve el foco a `main`.
- **Recorrido completo solo con teclado:** selección de perfil, tres etapas, mapa del proceso y salto a la tarjeta P3, nomenclatura (correlativo, apellido, proceso, tipo de documento, extensión y salida canónica), copia de prompt, casilla «Hecho en esta sesión», cambio de etapa, checklist, marca «Listo para abogado», impresión con `window.print` simulado, cambio de perfil y foco en un enlace de supervisión. Sin excepciones de página ni errores de consola.
- **Gestión de foco:** al cambiar de perfil/vista el foco va al `h1` de la vista; al cambiar de etapa va al `h2#stage-heading`; al saltar desde el mapa va al encabezado de la tarjeta destino (`#process-title-P3`); copiar un prompt, marcar una casilla o pulsar «Marcar como listo» conserva el foco en el control activado. La región en vivo no mueve el foco.
- **Foco visible:** 14 tipos de control comprobados con estilos computados (skip link, botón de perfil, cambiar de perfil, paso de etapa, `summary` del mapa, proceso del mapa, campo de año, `select` de proceso, botón de copia de nomenclatura, copiar prompt, `summary` de verificación, casilla de progreso, casilla de checklist y enlace de supervisión): `outline-style: solid`, grosor de **3 px**, color `rgb(62, 39, 35)` (`#3E2723`) y foco efectivamente recibido. No existe `outline: none` ni `outline: 0` en la hoja de estilos.
- **Etiquetas y errores:** los siete campos de nomenclatura tienen `label[for]` visible, texto de ayuda y error asociados por `aria-describedby`, y `aria-invalid` al perder foco con valor inválido. El error de correlativo explica el rango y cómo corregirlo; al corregir desaparece. El envío inválido anuncia «Revisa los campos marcados» y mantiene los botones de copia con `aria-disabled="true"`.
- **Regiones en vivo:** `#anuncios` es la única región `role="status"`, `aria-live="polite"`, `aria-atomic="true"`; no hay `role="alert"` ni `dialog`. Anuncia la copia correcta, el fallo del portapapeles sin confirmación falsa, los cambios de checklist y los motivos de controles no disponibles; conserva el foco.

## 5. Reflujo, zoom, objetivos táctiles y movimiento

- **Reflujo a 320, 360, 768, 1024 y 1280 px:** en las seis vistas, con salidas largas de nomenclatura, detalle «Qué verificar» abierto y estados marcados, `document.documentElement.scrollWidth <= window.innerWidth + 1`; el `h1` y el aviso demostrativo permanecen visibles. Las salidas usan `overflow-wrap: anywhere`.
- **Zoom de texto al 200 %:** simulado con viewport de 640 px (equivalente a 1280 px al 200 %); tamaño de fuente del cuerpo ≥16 px, sin desplazamiento horizontal y sin controles cortados fuera del viewport en perfil, Cliente, admisión con salidas, análisis con copia y progreso, y entrega marcada.
- **Objetivos táctiles de 44 × 44 px:** medidos a 1280 px y 360 px en las seis vistas sobre botones, enlaces, campos, `select`, `summary` y controles con `tabindex="0"`, con casillas medidas por su etiqueta asociada. Sin controles por debajo de 43.5 px (tolerancia de redondeo subpíxel); los enlaces dentro de párrafos quedan exceptuados por la especificación. Botones de copia y acciones tienen `min-height: 44px`, `min-width: 44px`.
- **Movimiento reducido:** con `prefers-reduced-motion: reduce` las transiciones y animaciones de los elementos inspeccionados quedan en `0s` y `animation-name: none`; la regla CSS global desactiva transiciones y animaciones. No hay `video`, `audio`, `marquee`, carrusel ni parpadeo.
- **Estados no dependientes del color:** las píldoras de estado incluyen icono SVG y texto («Pendiente», «Hecho», «Listo para abogado»); los errores incluyen icono/texto y `aria-invalid`; los enlaces se distinguen por subrayado además del color (verificado en estilo computado).

## 6. Hallazgos y cierre

| ID | Hallazgo | Gravedad | Cierre / evidencia | Estado |
|---|---|---|---|---|
| H-A11Y-01 | `axe-core` reportó como incompletas (`aria-prohibited-attr`) dos `div` con `aria-label` sin rol: `.case-header` y `.naming-outputs` en las vistas del Asistente. | Potencial grave (uso de ARIA no soportado en `div` genérico) | Se añadió `role="group"` a ambos contenedores en `portal/app.js`. El reanálisis de axe confirmó la desaparición de las incompletas de ARIA y 0 violaciones; la estructura se cubre con `accessibility.spec.js`. | **Cerrado** |
| H-A11Y-02 | `axe-core` no pudo evaluar automáticamente el contraste de 20 nodos de la cabecera por el pseudo-elemento decorativo `.app-header::before`; quedaban como incompletas. | Revisión manual requerida | Cálculo manual de todos los pares de tokens (sección 3): todos los textos cumplen AA; `#D97706` solo se usa en gráficos y texto grande. La barra decorativa no cubre texto. | **Cerrado con verificación manual** |
| H-A11Y-03 | Uso de ámbar `#D97706` como texto normal sobre blanco daría 3.19:1, por debajo de 4.5:1. | Grave si se usara en texto normal | El diseño reserva `#D97706` para iconos, bordes decorativos y texto grande; los enlaces y texto normal usan `#B45309` (5.02:1 sobre blanco, 4.74:1 sobre crema). Verificado en tokens y estilos computados. | **Cerrado** |
| H-A11Y-04 | Los controles no disponibles con `disabled` nativo no serían enfocables y su motivo no podría leerse. | Media | Se usa `aria-disabled="true"` con `aria-describedby` y manejadores que ignoran la activación; comprobado en enlaces, botones de copia y «Marcar como listo». | **Cerrado** |
| H-A11Y-05 | Un fallo de portapapeles podría dejar al usuario sin forma de obtener el texto. | Media | Se muestra el texto completo en `<pre class="prompt-fallback">` seleccionable, se anuncia el fallo y no se confirma éxito falso; prueba con fallo simulado en Chromium y Firefox. | **Cerrado** |

No quedan hallazgos graves o críticos abiertos. Las limitaciones de cobertura (WebKit/Safari/Edge y prueba manual en Windows/macOS) no son hallazgos del portal, sino verificaciones externas pendientes registradas en `docs/aceptacion.md`.

## 7. Cobertura de la especificación `accessibility`

| Requisito / escenario | Evidencia |
|---|---|
| Idioma, estructura y navegación semántica; salto al contenido | `accessibility.spec.js`: «estructura semántica…», «Tab enfoca «Saltar al contenido»…»; `shell.spec.js`. |
| Operación completa por teclado y foco visible | «recorrido completo solo con teclado…», «foco visible de al menos 3 px…». |
| Gestión de foco en navegación interna | Recorrido de teclado y aserciones de foco en `accessibility.spec.js`; `process-guidance.spec.js`, `routing.spec.js`. |
| Contraste, color y estados no dependientes del color | Sección 3 de esta auditoría; prueba «movimiento reducido… estados no dependientes del color»; `shell.spec.js` para paleta. |
| Etiquetas, instrucciones y errores asociados | «etiquetas, ayudas y errores asociados…»; `case-naming.spec.js`. |
| Mensajes de estado accesibles y no intrusivos | «regiones en vivo…»; `prompt-library.spec.js`, `delivery-readiness.spec.js`. |
| Reflujo, zoom y objetivos táctiles | «reflujo sin desplazamiento horizontal…», «zoom de texto al 200 %…», «objetivos táctiles de al menos 44 × 44 px…». |
| Movimiento reducido y sin destellos | «movimiento reducido…». |
| Axe-core sin violaciones graves ni críticas | «axe-core sin violaciones graves ni críticas en las seis vistas». |

## 8. Actualización de la ronda 2026-12-16: flujo de valor estático

La ronda 2026-12-16 añade dos secciones estáticas de «Flujo de valor»:

- **Perfil (`#value-overview`):** resumen de las tres etapas y sus procesos.
- **Espacio de trabajo (`#value-flow`):** barra de recorrido completa visible en las tres etapas, con los siete procesos en orden P5 → P6 → P1 → P2 → P3 → P4, el retorno del DOCX a `04_Borradores_Escritos` (CryptPad, gestión del expediente) y P7, más la nota de cierre.

Ambas secciones usan listas ordenadas accesibles (`<ol>`/`<li>`), no introducen controles ni elementos enfocables nuevos, no muestran códigos `P1`–`P7` visibles y conservan los mismos contrastes y tokens D10, el reflujo sin desplazamiento horizontal y la gestión de foco del resto de la interfaz. Su cobertura automatizada se añade en `tests/e2e/value-flow.spec.js`. Los resultados finales de la suite de esta ronda (16/16 unitarias, 150 E2E aprobadas y 1 omitida, incluidas las pruebas de flujo de valor en Chromium y Firefox) quedan registrados en `docs/aceptacion.md`.
