# Design: Hub de Aplicaciones Max Software

## Context

El hub es la **Capa 1** de la solución de tres capas descrita en `prompt.pdf` (documento completo, 4 páginas) y en el SRS de Max Software: una capa estática de identidad, guía y orquestación que conduce a CryptPad (Capa 2) y Prudencia.ai (Capa 3). No implementa los procesos de negocio, no recibe documentos, no ejecuta IA y no es el sistema de registro del expediente.

Fuentes normativas usadas, por orden de autoridad:

1. `prompt.pdf` (el `prompt.txt` está truncado a 4.095 bytes y no se usa).
2. `docs/SRSMaxSoftware.pdf`: §4 (P1–P7), §5 (RF y RNF), §6, §8.1 y Apéndice C.
3. `docs/Defensa y Diseño final.pdf`: rúbrica de 4 puntos y límite de 15 minutos.
4. Decisiones previas en `propuestas/03`, `04`, `06` y `07`, solo cuando no contradicen las fuentes anteriores.

### Conflictos resueltos antes de especificar

| # | Tensión detectada | Decisión adoptada |
|---|---|---|
| 1 | `prompt.txt` está truncado | Se usa `prompt.pdf` como fuente completa |
| 2 | `04` muestra la checklist y «Listo para abogado» al Abogado Supervisor | La checklist y la marca son del **Asistente Legal** antes de remitir; el abogado supervisa y aprueba en CryptPad/Prudencia.ai, no en el portal |
| 3 | `04` define «4 prompts» | Son **5**: P1, P2, P3, P4 y el prompt de lista de verificación de P7 |
| 4 | El SRS y el prompt escriben `Prudencia.ia`; `07` verificó que el dominio real es `prudencia.ai` | La interfaz y la configuración usan **Prudencia.ai**; `prudencia.ia` queda prohibido en la UI y en ejemplos de configuración |
| 5 | El prompt pide «código oficial» generado por el portal | El portal genera una **propuesta normalizada**; el código se consolida al registrarlo en el formulario de admisión de CryptPad, único sistema de registro |
| 6 | `04` agrega una pantalla de cierre con aprobación local del abogado | Se elimina: la checklist vive en la etapa 3 y se imprime; no existe aprobación local |
| 7 | `04` propone una cabecera de caso con materia, responsable y vencimiento | Se elimina: solo se muestra el código generado en la sesión; el resto son datos del expediente que el portal no debe recibir |
| 8 | `04` incluye el apellido como entrada, pero no lo usa en ninguna salida | Se usa para una tercera salida: **carpeta raíz sugerida** (`CÓDIGO - APELLIDO`), sin crear carpetas |
| 9 | `04` dice que cambiar de rol no borra estado; la privacidad exige no mezclar vistas | El estado se conserva **en memoria por rol** y nunca se muestra a otro rol; «Cambiar de perfil» vuelve a la selección y una recarga reinicia todo |
| 10 | `03`/`04` despliegan «en GitHub Pages/Netlify» con enlaces compartidos | La configuración estática es pública y no es control de acceso; se prohíben secretos y el uso con datos reales queda fuera de alcance |

## Goals / Non-Goals

**Goals**

- Entregar una especificación implementable y verificable en tres días, sin ambigüedad de alcance ni de comportamiento.
- Cubrir las cuatro funciones obligatorias del prompt: acceso por perfil, guía de los siete procesos, nomenclatura estandarizada y prompts en un clic.
- Hacer demostrables los cinco principios de interfaz: simplicidad, estructura, consistencia, tolerancia a errores y accesibilidad.
- Mantener una frontera de datos estricta: cero backend, cero almacenamiento persistente, cero peticiones de red propias y cero datos de expediente.
- Operar desde `file://` y desde una subruta estática, sin build obligatorio ni recursos remotos.

**Non-Goals**

- Autenticación, autorización real, sesiones, usuarios o recuperación de contraseñas.
- Cualquier función de CryptPad o Prudencia.ai: formularios, carga de archivos, carpetas, índice, Kanban, calendario, edición, chat, IA o reportes oficiales.
- Integración por API, iframe, scraping, OAuth o enlaces dinámicos con datos del caso.
- Generación de PDF/DOCX, firma digital, notificaciones, aprobación del abogado o fecha de aprobación.
- Búsqueda, cola de casos, métricas, analítica, modo oscuro, internacionalización o PWA.
- Parametrización del caso piloto en CryptPad y Prudencia.ai (prerrequisito operativo del equipo, documentado en `README.md`).

## Decisions

### D1. Arquitectura estática y pila tecnológica

- **Decisión**: HTML5 semántico, CSS3 y JavaScript clásico (sin módulos ES), con scripts cargados al final del `body` (`config.js`, `content.js`, `core.js`, `app.js`). Sin framework, sin bundler y sin paso de compilación para ejecutar.
- **Razón**: `file://` bloquea módulos ES y `fetch` de archivos locales; los scripts clásicos con estado global y contenido embebido funcionan con doble clic y en cualquier subruta. Un framework añade peso y un paso de build que no aporta valor con seis vistas y estado en memoria.
- **Alternativas descartadas**: React + Vite (exige `dist/` y build; más superficie de fallo), portal no-code (limita identidad, accesibilidad y ayudas locales).

Estructura de la entrega:

```text
portal/
├── index.html          # única página; contenedores de vistas y hoja imprimible
├── styles.css          # tokens, componentes, responsive y @media print
├── config.js           # window.MAX_HUB_CONFIG con las siete URLs
├── content.js          # catálogo de procesos, etapas y biblioteca de prompts
├── core.js             # lógica pura testeable (nomenclatura, URLs, estado)
├── app.js              # renderizado, eventos, enrutador hash y portapapeles
├── assets/
│   └── logo.svg        # logotipo oficial o M geométrica provisional
└── README.md           # operación, configuración y advertencias
tests/
├── core.test.cjs       # pruebas unitarias con node:test
└── e2e/                # pruebas Playwright (devDependency, fuera del runtime)
```

`core.js` se expone como global en el navegador y, si existe `module.exports`, como módulo CommonJS para las pruebas unitarias. El portal no carga nada desde `tests/`.

### D2. Rutas, vistas y control de acceso de vista previa

Rutas por fragmento, con segmentos fijos y sin parámetros:

| Hash | Vista | Perfil activo requerido |
|---|---|---|
| `#/perfil` (o vacío/desconocido) | Selección de perfil | ninguno |
| `#/cliente` | Solicitud de consulta del Cliente | `cliente` |
| `#/espacio/admision` | Espacio de trabajo, etapa 1 | `asistente` |
| `#/espacio/analisis` | Espacio de trabajo, etapa 2 | `asistente` |
| `#/espacio/entrega` | Espacio de trabajo, etapa 3 | `asistente` |
| `#/supervision` | Supervisión del Abogado | `abogado` |

Reglas del enrutador:

1. Al cargar sin perfil activo, cualquier hash distinto de `#/perfil` redirige a `#/perfil` (reemplazando la entrada de historial).
2. «Cambiar de perfil» fija `activeProfile = null` y navega a `#/perfil`; el estado en memoria de cada rol se conserva hasta recargar o cerrar la pestaña.
3. Al seleccionar un perfil se fija `activeProfile` y se navega a su vista inicial: Cliente → `#/cliente`; Asistente Legal → `#/espacio/admision` si nunca entró o a la última etapa de su estado en memoria; Abogado → `#/supervision`.
4. `hashchange` y `popstate` se resuelven con la misma función de guardia. Si el hash no coincide con el perfil activo, se muestra `#/perfil`.
5. El hash nunca contiene código de caso, apellido, nombre de archivo, etapa numérica ni estado. La etapa se identifica con un segmento semántico fijo.

### D3. Modelo de estado en memoria

```js
const state = {
  activeProfile: null,            // null | 'cliente' | 'asistente' | 'abogado'
  asistente: {
    stage: 'admision',            // 'admision' | 'analisis' | 'entrega'
    done: { p1: false, p2: false, p3: false, p4: false, p5: false, p6: false },
    naming: { year: '', correlative: '', surname: '', process: '', docType: '', version: '', extension: '' },
    checklist: { citations: false, format: false, index: false, ready: false }
  }
};
```

- El estado se crea al cargar la página y vive solo en memoria. No se serializa ni se escribe en ninguna API del navegador.
- `p7` no tiene bandera propia: su estado es `ready ? 'Listo para abogado' : 'Pendiente'`.
- Los contadores por etapa se derivan: etapa 1 = `done.p5 + done.p6` sobre 2; etapa 2 = `done.p1..done.p4` sobre 4; etapa 3 = `ready ? 1 : 0` sobre 1.
- `caseCode` se deriva de la salida válida actual del asistente de nomenclatura: si alguna entrada deja de ser válida, la cabecera vuelve a «Sin código de caso». No se guarda un código obsoleto.
- El perfil Cliente y el Abogado no tienen estado propio; su vista solo depende de la configuración de enlaces.
- Al seleccionar el Asistente Legal por primera vez, `stage` es `admision`; al volver desde otro perfil se restaura su `stage` y su estado.

### D4. Arquitectura de información y componentes

**Vista 1 — Selección de perfil (`#/perfil`)**

- Cabecera con logotipo, nombre completo, insignia «Vista demostrativa · El portal no almacena datos de expedientes» y sin control de cambio de perfil.
- Título `h1`: «¿Cómo vas a usar la suite?». Tres tarjetas de perfil en este orden: Cliente, Asistente Legal, Abogado Supervisor. Cada una con icono, título, una frase de propósito y botón:
  - Cliente → «Iniciar Solicitud de Consulta Legal» (entra a `#/cliente`).
  - Asistente Legal → «Entrar al espacio de trabajo».
  - Abogado Supervisor → «Revisar expedientes».
- Pie con lema y aviso de alcance.

**Vista 2 — Cliente (`#/cliente`)**

- `h1`: «Solicitud de consulta legal». Un único botón principal «Iniciar Solicitud de Consulta Legal» que abre `formulario` en pestaña nueva.
- Texto de apoyo: «Complete su solicitud en el formulario seguro. No comparta datos por otro medio.» y «Al enviar el formulario, CryptPad le mostrará su comprobante de registro.»
- Sin otros enlaces salvo «Cambiar de perfil» en la cabecera. Sin estado ni datos.

**Vista 3 — Asistente Legal (`#/espacio/...`)**

- Cabecera: marca, insignia de demostración, «Caso de trabajo: — / Sin código de caso» con acción «Generar código de caso» cuando falta, y «Cambiar de perfil».
- Aviso de vista previa de perfil.
- Indicador de etapas (`nav` con tres pasos): «Admisión y Expediente», «Análisis Jurídico IA», «Control y Entrega».
- Mapa del proceso (`nav` «Mapa del proceso»): siete entradas agrupadas por etapa con su estado; en escritorio ocupa una columna lateral de 260 px; en anchos menores se presenta como sección desplegable `<details>` abierta por defecto solo en escritorio.
- Panel de etapa:
  - **Etapa 1**: tarjetas P5 y P6 y, debajo, sección «Asistente de nomenclatura».
  - **Etapa 2**: tarjetas P1, P2, P3 y P4 en cuadrícula de dos columnas en escritorio y una en móvil.
  - **Etapa 3**: tarjeta P7 y, debajo, sección «Control de calidad de entrega».
- Sin modales ni cajones flotantes: «Qué verificar» usa `<details>` dentro de la tarjeta y la checklist es una sección en línea. Esto simplifica foco, teclado y lector de pantalla.
- Pie con lema y aviso de alcance.

**Vista 4 — Abogado Supervisor (`#/supervision`)**

- `h1`: «Supervisión de expedientes». Tres tarjetas de acceso: «Tablero Kanban de Estados» (`kanban`), «Calendario de Plazos» (`calendario`) y «Carpeta 04_Borradores_Escritos» (`borradores`), todas con insignia CryptPad.
- Aviso: «Vista de solo supervisión. La revisión y aprobación de los borradores se realizan en CryptPad y Prudencia.ai; este portal no aprueba ni notifica.»
- Sin checklist, prompts, nomenclatura, edición ni botones de aprobación.

**Anatomía única de tarjeta de proceso**

```text
┌──────────────────────────────────────────────┐
│ [icono]  Título del proceso    [Pendiente ○] │
│ Descripción en una o dos líneas              │
│ Insignia(s): [CryptPad] [Prudencia.ai]       │
│ Acciones: principal(es) y secundarias        │
│ [detalle desplegable: Qué verificar]         │
│ Estado de sesión: [Hecho en esta sesión □]   │
└──────────────────────────────────────────────┘
```

El orden visual y de tabulación es siempre: icono → título → estado → descripción → insignias → acciones → detalle → control de progreso (solo P1–P6). La acción principal de P1–P4 es «Copiar prompt»; «Abrir espacio en Prudencia.ai» es secundaria pero visible. Las acciones de P5, P6 y P7 son todas explícitas, sin tarjeta completamente clicable.

### D5. Catálogo canónico de etapas y procesos

El catálogo vive en `content.js`; el código interno (`P1`–`P7`) sirve para mapear la nomenclatura y las pruebas, pero **no se muestra** en títulos, navegación ni botones. La única excepción visible son las opciones del selector de proceso del asistente y el nombre de archivo generado.

| Etapa | Código | Título visible | Descripción visible | Insignias | Acciones (clave de configuración / prompt) |
|---|---|---|---|---|---|
| 1 | P5 | Admisión y registro del cliente | Registra la solicitud y el consentimiento en el formulario cifrado. | CryptPad | «Abrir formulario de admisión» (`formulario`) |
| 1 | P6 | Gestión y organización del expediente | Organiza los recaudos en la carpeta cifrada y mantén actualizado el Índice Maestro. | CryptPad | «Abrir carpeta del expediente» (`carpeta`); «Abrir Índice Maestro» (`indice`) |
| 2 | P1 | Análisis de la entrevista inicial | Extrae partes, hechos, fechas y vacíos probatorios de la entrevista. | Prudencia.ai | «Copiar prompt» (`prompt p1`); «Abrir espacio en Prudencia.ai» (`prudencia`) |
| 2 | P2 | Cronología y resumen | Ordena los hechos con cita a documento y página, y sintetiza lo esencial. | Prudencia.ai | «Copiar prompt» (`prompt p2`); «Abrir espacio en Prudencia.ai» (`prudencia`) |
| 2 | P3 | Revisión formal de contratos | Detecta cláusulas omitidas, datos incompletos e inconsistencias formales. | Prudencia.ai | «Copiar prompt» (`prompt p3`); «Abrir espacio en Prudencia.ai» (`prudencia`) |
| 2 | P4 | Redacción asistida de borradores | Genera un borrador editable en DOCX con la plantilla institucional. | Prudencia.ai | «Copiar prompt» (`prompt p4`); «Abrir espacio en Prudencia.ai» (`prudencia`) |
| 3 | P7 | Control, seguimiento de plazos y entrega | Da seguimiento al estado, vigila los plazos y consolida la entrega al abogado supervisor. | CryptPad + Prudencia.ai | «Abrir Tablero Kanban» (`kanban`); «Abrir Calendario de plazos» (`calendario`); «Abrir carpeta 04_Borradores_Escritos» (`borradores`); «Copiar prompt de lista de verificación» (`prompt p7`); «Abrir espacio en Prudencia.ai» (`prudencia`) |

Textos de etapa:

1. **Admisión y Expediente** — «Registra la solicitud, consolida el código y organiza los recaudos.»
2. **Análisis Jurídico IA** — «Ejecuta los cuatro análisis en Prudencia.ai y verifica sus citas.»
3. **Control y Entrega** — «Da seguimiento, completa la checklist y marca el caso listo para abogado.»

Contenido adicional de tarjetas:

- **P6**: lista estática de subcarpetas, sin controles: `01_Admision`, `02_Recaudos_Probatorios`, `03_Analisis_IA`, `04_Borradores_Escritos`, `05_Plantillas_Institucionales`. Texto: «Referencia de la estructura en CryptPad; el portal no crea ni modifica carpetas.»
- **P4**: nota de retorno: «Al exportar el DOCX, guárdalo en `04_Borradores_Escritos` desde la etapa Control y Entrega.»
- **P7**: nota de plazos: «Las alertas preventivas de 72 horas se configuran y revisan en el Calendario de CryptPad.»
- **P1–P4**: detalle «Qué verificar» con los metadatos de la plantilla correspondiente.
- **P1–P6**: control de progreso con etiqueta «Hecho en esta sesión» (casilla o interruptor; al alternar, el estado cambia entre «Pendiente» y «Hecho»). El texto de ayuda del progreso: «El avance es manual y solo vive en esta sesión; no se sincroniza con CryptPad ni Prudencia.ai.»

### D6. Asistente de nomenclatura

Ubicado en la etapa 1, sección «Asistente de nomenclatura». Es un formulario local sin envío (`preventDefault`), sin atributos `action`/`method` y con `autocomplete="off"`.

| Campo | Control | Valor por defecto | Validación |
|---|---|---|---|
| Año | `<input inputmode="numeric" maxlength="4">` | año actual del sistema | `^\d{4}$` y entero entre 2000 y 2100 |
| Correlativo | `<input inputmode="numeric" maxlength="3">` | vacío | `^\d{1,3}$` y entero entre 1 y 999 |
| Apellido | `<input type="text" maxlength="80">` | vacío | normalizado entre 1 y 40 caracteres `[A-Z0-9_]` |
| Proceso | `<select>` | opción vacía «Selecciona un proceso» | P1–P7 |
| Tipo de documento | `<select>` | opción vacía «Selecciona el tipo» | `Acta`, `Ficha`, `Cronologia`, `Resumen`, `Contrato`, `BorradorEscrito`, `Reporte`, `Indice` |
| Versión | `<input inputmode="numeric" maxlength="3">` | `1` | `^\d{1,3}$` y entero entre 1 y 999 |
| Extensión | `<select>` | opción vacía «Selecciona la extensión» | `.docx`, `.pdf` |

Etiquetas visibles de las opciones que llevan tilde o son compuestas: `Cronologia` → «Cronología»; `BorradorEscrito` → «Borrador de escrito»; `Indice` → «Índice». El valor enviado al nombre de archivo es siempre el token ASCII. Las opciones de proceso muestran «P4 — Redacción asistida de borradores», etc.

Normalización del apellido (función pura `normalizeSurname`):

```js
raw.normalize('NFD')
   .replace(/[\u0300-\u036f]/g, '')  // quita diacríticos: Ñ→N, ü→u
   .toUpperCase()
   .replace(/[^A-Z0-9]+/g, '_')      // todo separador no alfanumérico → _
   .replace(/^_+|_+$/g, '')          // recorta guiones bajos exteriores
```

Si el resultado queda vacío o supera 40 caracteres, el campo es inválido. No se recorta el apellido original; se normaliza completo.

Salidas derivadas (función pura `buildNamingOutputs(input)`):

```js
code     = `EXP-${year}-${String(correlative).padStart(3, '0')}`
file     = `${code}_${process}_${docType}_v${Number(version)}${extension}`
rootHint = `${code} - ${normalizedSurname}`
```

- Las tres salidas se muestran en elementos de texto seleccionables (nunca `innerHTML` con datos del usuario), con `overflow-wrap: anywhere`.
- La carpeta raíz sugerida lleva la nota «Referencia para CryptPad; el portal no crea carpetas».
- Botones «Copiar código», «Copiar nombre de archivo» y «Copiar carpeta sugerida». Se implementan como `<button type="button">`; no se deshabilitan con `disabled` nativo sino con `aria-disabled="true"` y supresión del evento, para que el usuario pueda enfocarlos y oír el motivo.
- Validación: al perder el foco (`blur`) y al corregir un campo previamente inválido; no se muestra error mientras el usuario escribe por primera vez en un campo vacío. Los errores usan `aria-invalid="true"` y `aria-describedby`. Las salidas solo existen si todos los campos son válidos; si no, se muestra el bloque de ayuda «Completa los datos para generar el código y el nombre» y no hay nada copiable.
- Portapapeles (`copyText`): si `navigator.clipboard && window.isSecureContext`, usar `navigator.clipboard.writeText(text)`; en caso contrario o si falla, intentar el respaldo con `<textarea>` fuera de pantalla y `document.execCommand('copy')`. Solo si la operación confirma éxito se anuncia «copiado»; si falla, se anuncia el fallo y las salidas quedan seleccionables. Nunca se lee el portapapeles.
- El código de la cabecera es `outputs.code` cuando todas las entradas son válidas; de lo contrario `null`.

### D7. Biblioteca de prompts

`content.js` contiene un arreglo `PROMPTS` con cinco objetos:

```js
{
  id: 'p1', process: 'P1', version: '1.0', title: 'Análisis de la entrevista inicial',
  status: 'respaldo',            // 'respaldo' | 'validada'
  validatedBy: null, validatedAt: null, evidence: null,
  whenToUse: '…', expectedOutput: '…', verify: ['…', '…'],
  text: '…'                      // texto exacto que se copia
}
```

Reglas de contenido y validación:

- Las cinco plantillas deben tener todos los campos no vacíos; `process` solo puede ser P1, P2, P3, P4 o P7.
- `status: 'validada'` exige `validatedBy`, `validatedAt` y `evidence` no vacíos. El responsable de la validación es el equipo de Prudencia.ai/abogado del proyecto; la evidencia se guarda en `docs/validacion-prompts.md` (fuera del runtime) y se referencia con un identificador.
- Mientras una plantilla esté en `respaldo`, la UI muestra la etiqueta visible «Versión de respaldo» y el texto «Pendiente de validar en Prudencia.ai»; el botón de copia funciona igual, pero nunca se presenta como validado.
- La entrega final exige las cinco en `validada` (ver `tasks.md`, grupo de contenido). Los textos base de este diseño son el punto de partida de la validación, no una declaración de aprobación.
- El botón «Copiar prompt» copia solo `text`. No abre Prudencia.ai, no ejecuta nada y no interpola datos.
- Las tarjetas P1–P4 muestran `<details>` «Qué verificar» con `whenToUse`, `expectedOutput` y `verify`. En P7 los mismos metadatos se muestran en un bloque desplegable junto a la acción de copia.
- Si el estado es `respaldo`, el detalle también muestra el aviso de versión de respaldo.

### D8. Control de calidad, marca de listo e impresión

Estados de la checklist: `citations`, `format`, `index` (booleanos) y `ready` (booleano derivado de la acción del usuario).

Transiciones:

1. Inicial: `citations = format = index = ready = false`.
2. Al marcar/desmarcar una casilla: se actualiza su booleano. Si se desmarca cualquiera con `ready === true`, se fija `ready = false` y se anuncia la revocación.
3. «Marcar como listo para abogado» solo responde si las tres casillas son `true`; en ese caso fija `ready = true` y se anuncia. Si faltan casillas, el control está `aria-disabled="true"` y su descripción indica cuántas faltan; al activarlo no ocurre nada y se anuncia el motivo.
4. «Revocar marca» aparece cuando `ready === true`; fija `ready = false` sin cambiar las casillas.
5. El estado de P7 es `ready ? 'Listo para abogado' : 'Pendiente'`. No existe bandera `p7` separada.

La sección «Control de calidad de entrega» contiene:

- Una frase de alcance: «Verificación manual del Asistente Legal. El portal no comprueba documentos ni envía el expediente.»
- Tres casillas con etiquetas visibles idénticas a las del requisito.
- El control de marcado y, si corresponde, «Revocar marca», más un mensaje de estado en región `aria-live`.
- La nota: «La entrega, el cambio de estado oficial y la aprobación se realizan en CryptPad y Prudencia.ai.»
- «Imprimir checklist».

Vista imprimible: `index.html` incluye un contenedor `.print-sheet` fuera de `#app`, oculto en pantalla con `display: none` y visible solo en `@media print`. Al imprimir, `#app` y los elementos de navegación se ocultan y la hoja se renderiza con los datos de la sesión en el momento de pulsar «Imprimir checklist» (se actualiza el DOM de la hoja justo antes de `window.print()`). La hoja contiene:

- Logotipo y nombre «Suite Integrada Max Software — Espacio del Paralegal».
- Título «Control de calidad de entrega».
- «Caso de trabajo: EXP-…» o «Caso de trabajo: Sin código de caso».
- Las tres casillas con estado escrito: «☑ Marcada» / «☐ Sin marcar».
- «Estado: Pendiente» o «Estado: Listo para abogado».
- Nota: «Este documento de control de la sesión no sustituye el reporte oficial de entrega ni la aprobación del abogado supervisor.»
- Lema y aviso de alcance demostrativo.

CSS de impresión: `@page { size: A4 portrait; margin: 16mm; }`, texto negro sobre blanco, 11–12 pt, sin sombras, sin controles ni enlaces visibles; la hoja debe caber en una página con las tres casillas y las notas. No se usa una ventana emergente ni un PDF generado en el cliente.

### D9. Configuración y enlaces

`config.js` es el único lugar con URLs externas:

```js
window.MAX_HUB_CONFIG = {
  formulario: "",  // formulario público de admisión en CryptPad (Cliente y P5)
  carpeta: "",     // carpeta raíz del expediente en CryptPad (P6)
  indice: "",      // Índice Maestro en CryptPad (P6)
  kanban: "",      // Tablero Kanban (P7 y Abogado)
  calendario: "",  // Calendario de plazos (P7 y Abogado)
  borradores: "",  // carpeta 04_Borradores_Escritos (P7 y Abogado)
  prudencia: ""    // espacio de trabajo en Prudencia.ai (P1–P4 y P7)
};
```

La entrega incluye las siete claves vacías. El `README.md` explica que se rellenan con URLs `https` reales verificadas en el ensayo. No se incluye una clave de reporte: el reporte de P7 se genera en Prudencia.ai con el prompt copiado.

Validación (`validateDestination(value)`):

1. Si `typeof value !== 'string'`, no es válida.
2. Recortar espacios exteriores; si queda vacía o supera 2048 caracteres, no es válida.
3. Parsear con `new URL(trimmed)`; si lanza, no es válida.
4. Exigir `protocol === 'https:'`, `hostname` no vacío, `username === ''` y `password === ''`; si no, no es válida.
5. Devolver `{ ok: true, url: trimmed }` o `{ ok: false, reason: 'missing' | 'invalid' | 'insecure' }`; el motivo visible siempre es «Pendiente de configuración», y el detalle técnico solo va al `README.md` y a las pruebas.
6. No se consulta DNS, certificado ni disponibilidad remota.

Renderizado de acciones:

- Disponible: `<a href="URL" target="_blank" rel="noopener noreferrer">…<span class="sr-only"> (se abre en una pestaña nueva en CryptPad|Prudencia.ai)</span></a>`.
- No disponible: `<button type="button" aria-disabled="true" aria-describedby="motivo-id">…</button>` con texto visible «Pendiente de configuración» y un `<span id="motivo-id">` que explica que el enlace aún no está configurado; el manejador ignora clic, Enter y Espacio.
- Los destinos se leen de `window.MAX_HUB_CONFIG` en cada renderizado; si el objeto no existe, se usa `{}` y todas las claves quedan no disponibles sin lanzar excepciones.
- Ninguna URL se concatena con estado. No se usan `window.open`, `location.href` ni `iframe` para abrir herramientas.

### D10. Sistema visual y accesibilidad

Tokens CSS obligatorios:

```css
:root {
  --color-amber: #D97706;        /* acentos gráficos, iconos, texto grande ≥24 px o ≥18,66 px negrita */
  --color-amber-dark: #B45309;   /* texto normal sobre blanco/crema y fondo de acción primaria */
  --color-amber-darker: #92400E; /* hover/active de acción primaria */
  --color-brown: #3E2723;        /* texto principal, bordes de foco, cabeceras */
  --color-cream: #FAF8F5;        /* fondo general */
  --color-white: #FFFFFF;        /* tarjetas y superficies */
  --color-border: #E7E1D8;       /* separadores decorativos */
  --color-muted: #6B5B52;        /* texto secundario (6,1:1 sobre crema) */
  --color-success: #2F6B4F;      /* Hecho / Listo */
  --color-warning: #B45309;      /* Pendiente de configuración */
  --color-danger: #9B2C2C;       /* errores */
  --color-focus: #3E2723;
  --radius-sm: 8px; --radius-md: 14px; --radius-lg: 20px;
  --font-sans: "Inter", "Source Sans 3", "Segoe UI", system-ui, -apple-system, sans-serif;
}
```

Reglas de contraste verificadas (WCAG 2.2 AA):

- Texto principal `#3E2723` sobre `#FFFFFF` (13,8:1) y sobre `#FAF8F5` (13,0:1).
- Texto secundario `#6B5B52` sobre blanco (6,5:1) y crema (6,1:1).
- Acción primaria: fondo `#B45309` con texto blanco (5,0:1); hover `#92400E` con blanco. **No** se usa blanco sobre `#D97706` (3,2:1) para texto normal ni marrón sobre ámbar (4,3:1).
- Enlaces y texto normal en ámbar oscuro `#B45309` sobre blanco (5,0:1) o crema (4,7:1). El ámbar `#D97706` se reserva para iconos, bordes decorativos y texto grande (≥24 px, o ≥18,66 px en negrita), donde 3,0:1 es suficiente.
- Foco: `outline: 3px solid var(--color-focus); outline-offset: 2px; border-radius: 4px;` sobre fondos blanco/crema; nunca `outline: none`. Los controles sobre fondos oscuros, si existieran, usan un anillo claro `#FFFFFF` con el mismo grosor.
- Estados: «Pendiente» (icono círculo + texto), «Hecho» (icono check + texto, color éxito), «Listo para abogado» (icono check doble + texto, color éxito), errores (icono + texto, color peligro). Sin dependencia exclusiva del color.
- Insignias de herramienta: píldora con borde `#3E2723` al 20 % y texto `#3E2723`; «CryptPad» y «Prudencia.ai» comparten forma y tipografía.

Tipografía y espaciado:

- Base 16 px, interlineado 1,5; cuerpo 400; títulos 600. Escala: 14 (metadatos), 16 (cuerpo), 18 (entradilla), 20 (h3), 24 (h2), 32 (h1), 40 (título de selección de perfil en escritorio).
- Ancho máximo de texto 72 caracteres (`max-width: 72ch`); contenedor máximo 1200 px; espaciado en múltiplos de 4/8 px.
- Iconografía SVG inline, familia única de línea, 24 × 24 px, trazo 1,75; iconos decorativos `aria-hidden="true"`; los iconos que comunican estado llevan texto adyacente.

Responsive:

- `>= 1024 px`: mapa del proceso como barra lateral de 260 px + contenido; etapa 2 en dos columnas; etapa 1 en dos columnas.
- `768–1023 px`: mapa como `<details>` sobre el contenido; tarjetas en dos columnas si el ancho lo permite.
- `< 768 px`: una columna; mapa como `<details>`; sin scroll horizontal a 320 px; nombres de archivo y rutas con `overflow-wrap: anywhere`.
- Objetivos táctiles de 44 × 44 px como mínimo en botones, pasos, casillas y enlaces de navegación; enlaces dentro de párrafos exceptuados.

Accesibilidad operativa:

- `index.html`: `<html lang="es-VE">`, `<header>`, `<nav aria-label="Etapas del trabajo">`, `<nav aria-label="Mapa del proceso">`, `<main id="contenido" tabindex="-1">`, `<footer>`; enlace «Saltar al contenido» como primer elemento enfocable.
- Un único `<h1>` por vista (`#/perfil`, `#/cliente`, `#/espacio/...` y `#/supervision`); el panel de cada etapa usa un `h2` enfocable (`tabindex="-1"`). Al cambiar de etapa se actualiza `document.title` y se mueve el foco a ese `h2`; al saltar desde el mapa se mueve al encabezado de la tarjeta destino (`tabindex="-1"`); al cambiar de vista se mueve al `h1`, sin anunciarlo dos veces por región en vivo.
- Región única `<div id="anuncios" class="sr-only" role="status" aria-live="polite" aria-atomic="true">` para confirmaciones de copia, cambios de listo/revocación y motivos de controles no disponibles; los errores de campo se asocian con `aria-describedby` y `aria-invalid`, y los errores críticos de portapapeles usan la misma región con texto de fallo.
- Las casillas usan `<input type="checkbox">` con `<label>` visible; los botones de copiar son `<button type="button">`; no hay controles sin nombre accesible.
- Controles no disponibles: `aria-disabled="true"` (no `disabled` nativo) para que sigan siendo enfocables y su motivo pueda leerse; el manejador impide la acción.
- `prefers-reduced-motion: reduce` desactiva transiciones no esenciales; no hay animaciones automáticas, audio ni video.
- Prueba de reflujo a 320 px, zoom de texto al 200 % en 1280 px y recorrido completo solo con teclado.

### D11. Portabilidad, rendimiento y operación

- Sin módulos ES ni `fetch` de archivos locales: contenido y prompts se cargan con `<script src="content.js">`. Las rutas de activos son relativas (`./styles.css`, `./assets/logo.svg`).
- Sin fuentes, iconos, CDN, analítica ni scripts de terceros. El logotipo es un SVG local; si no existe el logo oficial al construir, se usa una «M» geométrica modular provisional declarada en `README.md` y se sustituye por el oficial en cuanto se disponga de él.
- El estado y las funciones locales funcionan con la red desconectada desde `file://`. Los destinos externos requieren conexión y quedan fuera de la garantía de disponibilidad del portal.
- `README.md` documenta: cómo abrir el portal; las siete claves de `config.js` y su validación; cómo sustituir `assets/logo.svg`; la ubicación de `content.js` y el procedimiento de validación de prompts; cómo imprimir; qué no modificar (estructura de datos de prompts, reglas de nomenclatura, ausencia de almacenamiento); advertencia de uso con datos ficticios; limitación de que el portal no es control de acceso.

### D12. Estrategia de pruebas

Las pruebas de aceptación derivan de cada escenario de las diez especificaciones. Se organizan en tres niveles:

1. **Unitarias (`node --test tests/core.test.cjs`)**: funciones puras de `core.js`:
   - `normalizeSurname` y `buildNamingOutputs`: ejemplo canónico, tildes/ñ/separadores, límites 1/999, inválidos, apellido hostil, longitud 40.
   - `validateDestination`: HTTPS válido, `http`, `javascript:`, `data:`, relativa, credenciales, vacío, no string, espacios exteriores, longitud.
   - `validateNamingInput`: rangos, formatos, listas cerradas, errores por campo.
   - Máquina de estado: marcar/desmarcar P1–P6, habilitación de listo, revocación por casilla, revocación explícita, derivación de P7 y contadores, guardias de rol.
   - Integridad de `content.js`: cinco prompts con todos los campos obligatorios y metadatos de validación, procesos permitidos, estado `validada` con metadatos, ausencia de datos de caso en textos de prompts y de cadenas prohibidas (`RF-`, `RNF-`, `ACT-`, `prudencia.ia`).
2. **E2E con Playwright (dependencia de desarrollo, nunca del runtime)**:
   - Carga inicial, tres perfiles, botones explícitos, cambio de perfil y guardias de ruta.
   - Cliente: acción única, pestaña nueva, estado no disponible.
   - Asistente: siete tarjetas en 2/4/1, mapa, salto accesible, acciones por proceso, progreso y contadores, recarga.
   - Nomenclatura: ejemplo canónico, errores, copia (éxito y fallo simulado), cabecera, sin datos en URL/almacenamiento/red.
   - Prompts: cinco copias exactas, fallo de portapapeles, etiquetas de respaldo/validada.
   - Checklist: gating, marca, revocación, P7, hoja impresa a PDF de una página A4.
   - Enlaces: siete claves, rechazo de URLs inválidas, `rel`, `target`, ausencia de iframes/prefetch, `Referer` ausente, `window.opener` nulo.
   - Privacidad: cero cookies/almacenamiento/Service Worker, cero peticiones externas antes de activar acciones.
   - Accesibilidad: recorrido solo con teclado, foco visible, `aria-live`, `aria-disabled`, axe-core sin violaciones graves, viewports 320/360/768/1024/1280, zoom 200 % y `prefers-reduced-motion`.
3. **Verificación manual documentada**: contraste con analizador, impresión en Chrome y Firefox, apertura con doble clic en Windows y macOS, revisión de textos legales y prueba con tres usuarios que representen los perfiles (éxito, tiempo, errores, satisfacción 1–5), con corrección de los dos hallazgos más graves.

Criterios de bloqueo para la entrega: cualquier escenario `MUST`/`SHALL` incumplido, cualquier plantilla en `respaldo`, cualquier petición externa no provocada por el usuario, cualquier almacenamiento persistente o cualquier enlace de destino sin validar.

### D13. Riesgos y mitigación

| Riesgo | Mitigación |
|---|---|
| La configuración estática expone URLs de acceso a las herramientas y no autentica | Se declara que la vista por perfil no es control de acceso; sin secretos ni tokens; uso exclusivo con el caso ficticio; permisos reales en CryptPad/Prudencia.ai; para producción se requeriría autenticación federada y enlaces no públicos |
| Los prompts base no sean los «exactos» del Apéndice C, que en el SRS aparece como capturas | Se tratan como borradores de respaldo; la puerta de validación exige probarlos en Prudencia.ai, registrar evidencia y aprobarlos antes de la entrega; la UI los etiqueta como «Versión de respaldo» mientras tanto |
| El portapapeles falla en `file://` o en un navegador restrictivo | Respaldo con `execCommand` y, si falla, texto visible seleccionable; nunca se anuncia éxito falso |
| Un enlace real no está configurado o falla el día de la demo | Estado deshabilitado claro; ensayo previo con las siete claves; pestañas abiertas y guion de contingencia fuera del portal |
| La impresión supera una página según navegador o zoom | Hoja aislada con `@page A4`, estilos en pt, prueba en Chrome y Firefox a 100 %; contenido acotado a tres casillas y notas |
| El equipo intenta añadir funciones propias (Kanban, visor, IA) por presión de la demo | Especificaciones negativas y pruebas E2E que verifican ausencia de iframes, tableros, calendarios y peticiones; la demo de herramientas ocurre en las herramientas reales |
| El proyecto se percibe como «software propio» y no como capa de orquestación | Lenguaje y avisos en la interfaz; propuesta y `README.md` explican la frontera; cada tarjeta muestra la herramienta destino; el portal no ejecuta procesos |
| Cambios de alcance de última hora | Congelamiento el 16 de diciembre a las 18:00; después solo se corrigen defectos que bloqueen escenarios, no se añaden capacidades |

### D14. Plan de migración y despliegue

No hay sistema existente que migrar. El despliegue es la publicación de la carpeta `portal/`:

1. Construir y probar localmente con `config.js` vacío y luego con las siete URLs reales del ensayo.
2. Validar prompts y registrar evidencia en `docs/validacion-prompts.md`; actualizar `content.js` a `validada`.
3. Ejecutar pruebas unitarias, E2E y el recorrido manual de la matriz de aceptación.
4. Copiar `portal/` al equipo de demostración (carpeta local y copia en el alojamiento estático elegido) y verificar la apertura por `file://` y por subruta.
5. **Rollback**: al ser estático, se conserva la versión anterior de `portal/` y se sustituye la carpeta completa si la nueva falla; no hay estado ni datos que restaurar. Si el portal no está estable al congelamiento, se presenta la variante A (página de inicio de marca dentro de CryptPad) documentada en `propuestas/03`.

### D15. Preguntas abiertas

No hay preguntas que bloqueen la especificación. Quedan como **insumos de contenido** verificables en tareas, sin cambiar el comportamiento ni el enfoque:

- URLs reales de las siete claves (el sistema funciona en estado «Pendiente de configuración» hasta que existan).
- Evidencia de validación de los cinco prompts (la UI distingue `respaldo` de `validada`).
- Logotipo oficial (a falta de él se usa la «M» geométrica provisional).

## Anexo A — Línea base de prompts (estado inicial: `respaldo`)

Los textos siguientes son el punto de partida para la validación en Prudencia.ai. **Ninguno se considera validado hasta cumplir el protocolo del Anexo B.** P1–P4 provienen de la propuesta `04`; P7 se redacta aquí a partir de RF-ReporteEntrega y del prompt del módulo 3. La UI debe etiquetarlos como «Versión de respaldo» mientras `status === 'respaldo'`.

### P1 — Análisis de la entrevista inicial
- **Cuándo usarla**: al recibir la transcripción o las notas de la entrevista inicial.
- **Salida esperada**: ficha estructurada con partes, hechos, fechas y vacíos probatorios, con cita por hecho.
- **Qué verificar**: que cada hecho tenga cita; que los vacíos estén marcados; que no haya partes ni fechas inventadas.
- **Texto**:

> Actúa como analista jurídico. De la transcripción o notas de la entrevista adjunta, extrae una ficha estructurada con: partes intervinientes, hechos preliminares, fechas relevantes y vacíos probatorios. Devuelve una tabla con cita de página o párrafo para cada hecho. Si un dato no consta, escribe “NO CONSTA”; no inventes información.

### P2 — Cronología y resumen
- **Cuándo usarla**: cuando el expediente ya tiene recaudos suficientes para ordenar los hechos.
- **Salida esperada**: cronología ascendente con fecha, hecho, documento y página; contradicciones marcadas; resumen ejecutivo de hasta 300 palabras.
- **Qué verificar**: que cada cita exista en el documento; que las fechas sean coherentes; que las contradicciones estén señaladas.
- **Texto**:

> Construye una cronología ascendente del expediente adjunto. Para cada hito indica: fecha, hecho, documento de origen y página. Máximo 20 hitos. Marca las contradicciones entre documentos. Al final, genera un resumen ejecutivo de máximo 300 palabras con referencias a las fuentes. No agregues hechos que no estén en los documentos.

### P3 — Revisión formal de contratos
- **Cuándo usarla**: al revisar formalmente un contrato frente a la lista de cláusulas esenciales.
- **Salida esperada**: tabla de hallazgos con cláusula, estado, página, severidad y recomendación.
- **Qué verificar**: que las omisiones sean reales; que las páginas coincidan; que no confunda forma con fondo.
- **Texto**:

> Revisa el contrato adjunto contra la lista de cláusulas esenciales de la plantilla institucional. Devuelve una tabla con: cláusula, estado (presente / ausente / inconsistente), página, severidad (alta / media / baja) y recomendación. Señala discrepancias de fechas, montos y datos de las partes, incluida la cláusula de jurisdicción y la fecha de vigencia. No emitas opinión de fondo ni sustituyas al abogado.

### P4 — Redacción asistida de borradores
- **Cuándo usarla**: después de validar cronología y resumen y con la plantilla institucional adjunta.
- **Salida esperada**: borrador preliminar editable en DOCX, con marcas `[VERIFICAR]` donde falte información.
- **Qué verificar**: formato, citas, datos de las partes, coherencia con la cronología y marcas `[VERIFICAR]`.
- **Texto**:

> Redacta un borrador preliminar de escrito legal usando únicamente la cronología validada y la plantilla institucional adjunta. Mantén el formato de títulos, tablas y citas. Marca con [VERIFICAR] todo dato que falte o que deba confirmar el abogado. Entrega el resultado en formato editable DOCX.

### P7 — Lista de verificación de entrega
- **Cuándo usarla**: antes de marcar el caso como listo para abogado y de consolidar la entrega.
- **Salida esperada**: índice consolidado y estado de completitud del expediente, con faltantes e inconsistencias citadas.
- **Qué verificar**: que el índice coincida con los archivos y el Índice Maestro; que los faltantes estén sustentados; que no se emita aprobación jurídica.
- **Texto**:

> Actúa como asistente de control de calidad documental. Con los archivos del expediente adjunto, elabora la lista de verificación de entrega y el índice consolidado: (1) documentos que componen el expediente, versión y ubicación en el Índice Maestro; (2) estado de completitud por sección, indicando qué falta; (3) inconsistencias, contradicciones o datos que requieran confirmación; (4) índice consolidado final. Cita el documento y la página de cada afirmación. Si un dato o documento no consta, escribe “NO CONSTA”; no inventes información. No emitas aprobación jurídica ni sustituyas al abogado supervisor.

## Anexo B — Protocolo de validación de prompts

Para cada plantilla, con el caso ficticio y el entorno real de Prudencia.ai:

1. Ejecutar el texto tal como está en `content.js`, sin añadir instrucciones fuera de él.
2. Guardar evidencia: fecha, responsable, versión de la plantilla, expediente de prueba, salida obtenida y verificación de que no inventa datos ni omite citas.
3. Revisar que la salida cumpla `expectedOutput` y que los puntos de `verify` sean comprobables.
4. Si se ajusta el texto, incrementar la versión y repetir la prueba.
5. Registrar en `docs/validacion-prompts.md`: `id`, `version`, `validatedBy`, `validatedAt` (ISO 8601) y `evidence` (ruta o identificador del archivo de evidencia).
6. Actualizar en `content.js` `status: 'validada'` y los tres metadatos; ejecutar la prueba de integridad de contenido.

Sin los seis pasos, la plantilla permanece en `respaldo` y la puerta de contenido de `prompt-library` no se supera.

## Anexo C — Matriz de trazabilidad

### C.1. Prompt de la Defensa (fuente primaria)

| Fuente | Requisito o idea | Dónde se especifica |
|---|---|---|
| `prompt.pdf` §1 | Capa 1: acceso por perfil, guía P1–P7, nomenclatura, prompts en un clic | `profile-views`, `process-guidance`, `case-naming`, `prompt-library`, `tool-links` |
| §1 | No clonar CryptPad ni Prudencia; enlazar entornos reales | `tool-links` (sin incrustar), `process-guidance` (sin lógica de negocio), `data-privacy`; propuesta |
| §2.A | Logo geométrico y paleta `#D97706 / #3E2723 / #FAF8F5 / #FFFFFF` | `visual-identity` (marca, paleta), diseño D10 |
| §2.A | Tipografía sans-serif de alta legibilidad | `visual-identity` (tipografía local) |
| §2.A | Nunca mostrar códigos técnicos del SRS en botones o menús | `visual-identity` (lenguaje natural) |
| §2.A | Simplicidad: flujo lineal en 3 etapas | `process-guidance` (tres etapas lineales, navegación libre) |
| §2.A | Estructura: correspondencia exacta con P1–P7 | `process-guidance` (siete procesos exactos, mapa del proceso) |
| §2.A | Consistencia: tarjetas uniformes con icono, estado, badge y acción | `visual-identity` (tarjetas uniformes), `process-guidance` (composición) |
| §2.A | Tolerancia a errores: generador con listas predefinidas | `case-naming` |
| §2.A | Accesibilidad: alto contraste, jerarquía, etiquetas, responsive ISO 9241 | `accessibility`, `visual-identity` (paleta) |
| §2.B | Pantalla de selección de perfil y tres vistas | `profile-views` |
| §2.B | Cliente: vista minimalista con único botón al formulario público | `profile-views` (perfil Cliente) |
| §2.B | Asistente Legal: espacio completo con 7 procesos y enlaces | `profile-views`, `process-guidance` |
| §2.B | Abogado: supervisión con Kanban, Calendario y `04_Borradores_Escritos` | `profile-views` (supervisión), `tool-links` |
| §2.B | Módulo 1: formulario, carpeta, Índice Maestro y asistente de nomenclatura | `process-guidance` (P5, P6), `case-naming`, `tool-links` |
| §2.B | Módulo 2: P1–P4 con copiar prompt y abrir Prudencia | `process-guidance` (P1–P4), `prompt-library`, `tool-links` |
| §2.B | Módulo 3: Kanban, calendario 72 h, prompt de lista de verificación y checklist | `process-guidance` (P7), `prompt-library` (P7), `delivery-readiness` |
| §2.B | Checklist obligatoria de tres puntos antes de «Listo para Abogado» | `delivery-readiness` |
| §3 | Parametrización de CryptPad y Prudencia.ai | Fuera del portal; prerrequisito operativo documentado en `README.md` y tareas |
| §4 | Rúbrica: arquitectura, identidad, usabilidad, demo de herramientas, flujo de valor | `profile-views`, `visual-identity`, `accessibility`, `process-guidance`, `delivery-readiness`; demo de herramientas fuera del portal |

### C.2. SRS de Max Software

| SRS | Alcance en el hub | Dónde se especifica |
|---|---|---|
| RF-AdmisionCliente (P5) | Solo enlace al formulario cifrado real; el portal no captura datos | `profile-views` (Cliente), `process-guidance` (P5), `tool-links` |
| RF-CodigoCaso (P5) | El portal propone la nomenclatura; el registro oficial y la unicidad viven en CryptPad | `case-naming` (formato, no sistema de registro) |
| RF-GestionDocumental / RF-InteroperabilidadDoc (P6, P2, P4) | Enlaces a carpeta e Índice Maestro; lista de subcarpetas; nomenclatura con versión y extensión; recordatorio de retorno del DOCX | `process-guidance` (P6, P4, P7), `case-naming`, `tool-links` |
| RF-TableroEstados (P7) | Enlace al Kanban real; sin tablero propio | `process-guidance` (P7), `profile-views` (Abogado), `tool-links` |
| RF-AgendaPlazos (P7) | Enlace al calendario real y nota de alertas de 72 h; sin cálculo local | `process-guidance` (P7), `profile-views` (Abogado), `tool-links` |
| RF-AnalisisEntrevista (P1) | Tarjeta con prompt P1 y enlace a Prudencia.ai | `process-guidance`, `prompt-library` |
| RF-CronologiaHechos y RF-ResumenExpediente (P2) | Tarjeta con prompt P2 que pide cronología y resumen | `process-guidance`, `prompt-library` |
| RF-RevisionContrato / RF-BaseConocimiento (P3) | Prompt P3 y enlace al espacio con la base de conocimiento ya configurada | `process-guidance`, `prompt-library`; base fuera del portal |
| RF-BorradorEscrito (P4) | Prompt P4, enlace a Prudencia.ai y recordatorio de retorno a `04_Borradores_Escritos` | `process-guidance` (P4), `prompt-library` |
| RF-ReporteEntrega (P7) | Prompt P7 y checklist local de tres puntos; el reporte oficial se genera en Prudencia.ai | `prompt-library` (P7), `delivery-readiness` |
| RNF-CifradoExtremo | El portal no toca el dato; enlaces HTTPS validados; sin incrustar; sin datos añadidos | `data-privacy`, `tool-links` |
| RNF-NoEntrenamientoIA | El portal no envía datos a IA ni ejecuta prompts; textos fijos | `data-privacy`, `prompt-library` |
| RNF-ControlAccesoRol | Vista previa por perfil sin autenticación; permisos reales en las herramientas | `profile-views`, `data-privacy` (no es control de acceso) |
| RNF-TrazabilidadCitas | Checklist «Citas verificadas contra los recaudos originales» y criterios de verificación de prompts; verificación manual | `delivery-readiness`, `prompt-library` |
| RNF-FidelidadFormato | Checklist «Formato DOCX/PDF preservado» y verificación de P4 | `delivery-readiness`, `prompt-library` |
| RNF-DisponibilidadNube | Portal estático, sin backend, operable localmente y en hosting estático; disponibilidad de las herramientas externas fuera de su control | `static-portability`, `tool-links` |
| RNF-TiempoProcesamiento y RNF-TiempoCargaRepos | No aplican al hub: miden a Prudencia.ai y CryptPad. Se deja constancia de que el SRS expresa 5 s en el texto de RNF-TiempoCargaRepos y 90 s en su métrica; el portal no promete ninguno de esos tiempos | Fuera de alcance; `design.md` |
| §8.1 ACT-01, ACT-02, ACT-03 | Vistas del Asistente Legal, Abogado Supervisor y Cliente | `profile-views`; sin mostrar los códigos ACT en la UI |

### C.3. Rúbrica de la Defensa (4 puntos, 15 minutos)

| Criterio | Peso | Evidencia en el hub | Evidencia fuera del hub |
|---|---|---|---|
| Arquitectura de la solución y flujo de valor | 1,00 | Frontera de datos, enlaces HTTPS, tres etapas, siete procesos, flujo P4 → `04_Borradores_Escritos` → P7 | Diagrama de 3 capas y parametrización de herramientas |
| Diseño del aspecto e identidad | 0,25 | Logo, paleta, tipografía, tarjetas uniformes, avisos y lema | Formulario CryptPad y plantilla DOCX con la misma identidad |
| Elementos de usabilidad y perfiles | 0,25 | Tres perfiles, cinco principios, nomenclatura, checklist, accesibilidad | Prueba con tres usuarios y métricas |
| Demostración de cada componente | 2,00 | Solo transición y enlaces; el portal no sustituye la demo | CryptPad y Prudencia.ai en vivo |
| Demostración del flujo de valor | 0,50 | Guía P5 → P7, prompt de P7 y checklist | Retorno real del DOCX, versionado y Kanban |

### C.4. Escenarios que no se delegan en el portal

- Enviar la solicitud, cifrar documentos, crear carpetas, gestionar permisos, actualizar el Kanban o configurar alertas de 72 h.
- Cargar recaudos, ejecutar prompts, generar cronologías, informes, borradores o reportes oficiales.
- Aprobar escritos, firmar, notificar al abogado o registrar la fecha de aprobación.
- Medir tiempos de procesamiento de IA o de carga del repositorio.
- Demostrar en vivo CryptPad y Prudencia.ai (lo hace el equipo en las herramientas reales).
