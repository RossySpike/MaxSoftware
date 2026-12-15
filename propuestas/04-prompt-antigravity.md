# Prompt de construcción para Antigravity — Portal Orquestador Max Software

> **Cómo usar este archivo:** pégalo completo en Antigravity como especificación de construcción. Está alineado con `prompt.pdf` (4 páginas), con el SRS y con la rúbrica de la defensa del 17 de diciembre (NRC 16354).
>
> **Decisión de arquitectura asociada:** Variante C de `03-tres-variantes-arquitectura.md`.
>
> **Concepto de hub asociado:** híbrido “ruta guiada con consola de caso” de `06-propuestas-hub.md`. Si el tiempo aprieta, se construye el esqueleto H1 (ruta de 3 etapas) y se añade la consola solo si alcanza.

---

## 1. Rol y objetivo

Actúa como desarrollador front-end senior. Construye un **portal web estático** llamado **“Suite Integrada Max Software — Espacio del Paralegal”** para la defensa final del 17 de diciembre de 2026.

El portal es la **Capa 1** de un ecosistema de 3 capas:

1. **Capa 1 — Portal estático:** identidad, selección de perfil, guía de los 7 procesos, nomenclatura, prompts y checklist.
2. **Capa 2 — CryptPad:** formulario cifrado, carpetas, Índice Maestro, Kanban y calendario.
3. **Capa 3 — Prudencia.ia:** análisis de entrevista, cronología, revisión de contrato y borrador DOCX.

El portal **no reemplaza** a CryptPad ni a Prudencia.ia. Su trabajo es que el paralegal sepa **qué hacer, con qué herramienta y con qué prompt**, y que la suite se vea como un solo producto.

**Caso piloto obligatorio:** `EXP-2026-001 / INSP-CCS-2026-4419 — María Elena Gómez vs Logística del Sur C.A.`

---

## 2. Restricciones no negociables

1. **Sin backend, sin base de datos, sin autenticación, sin API keys.**
2. **Sin almacenar datos de casos.** No uses `localStorage`, `sessionStorage`, cookies ni IndexedDB para contenido de expedientes.
3. **Sin formularios de captura ni carga de archivos.** La admisión ocurre en CryptPad; el análisis, en Prudencia.ia.
4. **Sin clonar funcionalidades:** no construyas Kanban, calendario, carpetas, editor de documentos, chat ni IA.
5. **Sin iframes** de CryptPad o Prudencia.ia: abre siempre en pestaña nueva con `rel="noopener noreferrer"`.
6. **Sin códigos técnicos del SRS en la interfaz** (nada de “RF-01”, “RNF-02” como etiqueta principal). Usa lenguaje jurídico natural.
7. **Sin datos personales reales.** El modo demostración usa solo el caso ficticio `EXP-2026-001`.
8. **Sin dependencias externas críticas.** Si no hay internet en el aula, el portal debe abrir y verse bien desde una carpeta local.
9. **Sin animaciones que impidan leer.** Respeta `prefers-reduced-motion`.
10. **El portal no es el sistema de registro.** Genera el string `EXP-2026-001` y el nombre del archivo; el código se vuelve oficial cuando se registra en el formulario de admisión de CryptPad.

---

## 3. Stack y entrega

- **Preferido:** HTML5 + CSS3 + JavaScript vanilla, sin build obligatorio.
- **Alternativa:** React ligero, solo si se entrega también una carpeta `dist/` estática que abra con doble clic.
- **Sin** frameworks CSS externos, sin CDNs obligatorios, sin fuentes remotas obligatorias.
- **Iconos:** SVG inline o una sola familia local; no mezclar estilos.
- **Logo:** SVG en `assets/logo.svg`; si no existe logo oficial, construye una “M” geométrica modular con `currentColor`.
- **Entrega:**

```
portal/
├── index.html
├── styles.css
├── app.js
├── config.js
├── assets/
│   ├── logo.svg
│   └── capturas/          # opcional, para contingencia
└── README.md
```

El `README.md` debe explicar: cómo abrir el portal, cómo configurar los enlaces en `config.js`, qué no se debe modificar y cómo imprimir la checklist.

---

## 4. Sistema de diseño

### 4.1 Tokens

```css
:root {
  --color-amber: #D97706;
  --color-amber-dark: #B45309;
  --color-brown: #3E2723;
  --color-cream: #FAF8F5;
  --color-white: #FFFFFF;
  --color-border: #E7E1D8;
  --color-muted: #6B5B52;
  --color-success: #2F6B4F;
  --color-warning: #B45309;
  --color-danger: #9B2C2C;
  --radius-sm: 8px;
  --radius-md: 14px;
  --radius-lg: 20px;
  --shadow-card: 0 8px 24px rgba(62, 39, 35, 0.08);
  --font-sans: "Inter", "Source Sans 3", system-ui, -apple-system, "Segoe UI", sans-serif;
}
```

- Fondo general: `--color-cream`.
- Tarjetas: `--color-white` con borde `--color-border` y sombra suave.
- Texto principal: `--color-brown`.
- Acentos y acciones: `--color-amber`; para texto sobre blanco usa `--color-amber-dark`.
- No uses ámbar para texto corrido pequeño sobre blanco: no alcanza contraste AA.

### 4.2 Tipografía y espaciado

- Base 16 px, interlineado 1.5.
- Títulos: 600; cuerpo: 400.
- Escala: 12, 14, 16, 20, 24, 32, 40 px.
- Espaciado en múltiplos de 4 u 8 px.
- Ancho máximo de lectura: 72 caracteres.
- Diseño responsivo para oficina: 1280 px, 1024 px, 768 px y 360 px (ISO 9241).

### 4.3 Componentes obligatorios

| Componente | Uso |
|---|---|
| `AppHeader` | Logo, nombre de la suite, badge “Modo demostración”, botón “Cambiar de perfil” |
| `ProfileSelector` | Tres tarjetas: Cliente, Asistente Legal, Abogado Supervisor |
| `StageStepper` | 3 etapas: Admisión y Expediente · Análisis Jurídico IA · Control y Entrega |
| `CaseHeader` | Código, materia, responsable, etapa y vencimiento; solo lectura |
| `ProcessCard` | Icono, título en lenguaje natural, descripción, estado, badge de herramienta y acción |
| `ToolBadge` | “CryptPad” o “Prudencia.ia” |
| `StatusPill` | “Hecho”, “Pendiente”, “Bloqueado”; texto + icono, no solo color |
| `NamingAssistant` | Formulario local para código y nombre de archivo |
| `PromptDrawer` | Panel con las 4 tarjetas de prompt y botón “Copiar Prompt/Skill Validado” |
| `QualityChecklist` | Tres casillas obligatorias + botón “Listo para abogado” |
| `EmptyState` | “Pendiente de configuración” cuando falta una URL |
| `Toast` | “Prompt copiado” con `aria-live="polite"` |

**Regla de interacción:** la tarjeta no es clickeable completa; el usuario pulsa un botón explícito. Esto evita ambigüedad y mejora accesibilidad.

---

## 5. Arquitectura de información

### 5.1 Pantalla 1 — Selección de perfil

Debe ser la primera pantalla. Tres tarjetas:

1. **Cliente (ACT-03):**
   - Vista minimalista.
   - Un único botón principal: **“Iniciar Solicitud de Consulta Legal”**.
   - El botón abre el enlace público del formulario cifrado de CryptPad (P5).
   - Texto de apoyo: “Complete su solicitud en el formulario seguro. No comparta datos por otro medio.”

2. **Asistente Legal / Paralegal (ACT-01):**
   - Vista completa de trabajo.
   - Acceso a los 7 procesos, a los tres módulos y a los enlaces de ambas plataformas.
   - Botón: **“Entrar al espacio de trabajo”**.

3. **Abogado Supervisor (ACT-02):**
   - Vista ejecutiva de supervisión.
   - Enlaces directos a Tablero Kanban, Calendario de Plazos y carpeta `04_Borradores_Escritos`.
   - Botón: **“Revisar expedientes”**.

Aviso permanente: “Vista demostrativa. El portal no almacena datos de expedientes.”

### 5.2 Pantalla 2 — Caso activo

- Cabecera con código `EXP-2026-001`, materia, responsable, etapa y vencimiento.
- `StageStepper` con las 3 etapas.
- Contenido del módulo seleccionado.
- Botón “Cambiar de caso” que vuelve a la selección de perfil.

### 5.3 Pantalla 3 — Módulo 1: Admisión, Expediente y Nomenclatura (P5 y P6 — CryptPad)

Tarjetas:

1. **Formulario de Admisión** — “Registra la solicitud y el consentimiento en el formulario cifrado.” → CryptPad.
2. **Carpeta Cifrada del Expediente** — “Organiza los recaudos en las cinco subcarpetas estándar.” → CryptPad.
3. **Índice Maestro** — “Mantén el índice de documentos, versiones y ubicación.” → CryptPad.
4. **Asistente de Nomenclatura** — “Genera el código y el nombre normalizado del archivo.” → herramienta local.

Subcarpetas que debe mostrar como referencia (sin replicarlas):

`01_Admision` · `02_Recaudos_Probatorios` · `03_Analisis_IA` · `04_Borradores_Escritos` · `05_Plantillas_Institucionales`

### 5.4 Pantalla 4 — Módulo 2: Estación de Análisis y Redacción Jurídica (P1–P4 — Prudencia.ia)

Cuatro tarjetas:

1. **Analizar la Entrevista** — “Extrae partes, hechos, fechas y vacíos probatorios.” → Prudencia.ia.
2. **Cronología y Resumen** — “Ordena los hechos con cita a recaudo y página.” → Prudencia.ia.
3. **Revisión Formal de Contrato** — “Detecta omisiones, inconsistencias y cláusulas faltantes.” → Prudencia.ia.
4. **Borrador de Escrito DOCX** — “Genera un borrador editable con la plantilla institucional.” → Prudencia.ia.

Cada tarjeta tiene:

- Botón **“Copiar Prompt/Skill Validado”**.
- Botón **“Abrir Expediente en Prudencia.ia”**.
- Una línea de verificación: “La IA propone; el paralegal verifica; el abogado firma.”

### 5.5 Pantalla 5 — Módulo 3: Seguimiento de Plazos y Consolidación de Entrega (P7 — CryptPad + Prudencia.ia)

Tarjetas:

1. **Tablero Kanban de Estados** — “Actualiza el estado del expediente.” → CryptPad.
2. **Calendario de Audiencias y Vencimientos** — “Revisa la alerta de 72 horas.” → CryptPad.
3. **Reporte de Entrega** — “Genera el índice consolidado y el estado de completitud.” → Prudencia.ia.
4. **Checklist de Control de Calidad** — “Verifica los tres puntos obligatorios antes de entregar.” → local, imprimible.

Checklist obligatoria:

1. Citas verificadas contra los recaudos originales (trazabilidad).
2. Formato DOCX/PDF preservado (fidelidad).
3. Archivo registrado en el Índice Maestro.

El botón **“Listo para abogado”** permanece deshabilitado hasta que las tres casillas estén marcadas. No persiste el estado al recargar.

### 5.6 Pantalla 6 — Cierre

- Resumen del caso y checklist completa.
- Bloque de aprobación del abogado supervisor (solo si el rol es ACT-02).
- Botón “Imprimir checklist”.
- Botón “Volver al caso”.

---

## 6. Estado y datos

### 6.1 Estado permitido

Solo en memoria, durante la sesión:

```js
const state = {
  role: "paralegal",        // "cliente" | "paralegal" | "abogado"
  caseCode: "EXP-2026-001",
  stage: 1,                 // 1 | 2 | 3
  completed: new Set(),     // ids de procesos marcados como hechos
  checks: new Set(),        // ids de la checklist
};
```

- Al recargar, todo vuelve al estado inicial. Es una decisión deliberada: el portal no persiste nada.
- No guardes `state` en `localStorage`, `sessionStorage`, cookies ni IndexedDB.

### 6.2 Configuración de enlaces

`config.js` debe ser el único lugar con URLs. Usa una variable global, no un módulo ES, para que `index.html` funcione con doble clic desde `file://`:

```js
// config.js
window.ENLACES = {
  formulario:  "", // formulario público de admisión en CryptPad
  carpeta:     "", // carpeta del expediente en CryptPad
  indice:      "", // Índice Maestro en CryptPad
  kanban:      "", // Tablero Kanban
  calendario:  "", // Calendario de plazos
  borradores:  "", // carpeta 04_Borradores_Escritos
  prudencia:   "", // espacio de trabajo en Prudencia.ia
  reporte:     ""  // reporte de entrega, si existe
};
```

```html
<!-- index.html: sin type="module" para evitar bloqueos de CORS en file:// -->
<script src="config.js"></script>
<script src="app.js"></script>
```

- Si una URL está vacía, el botón se muestra deshabilitado con “Pendiente de configuración”.
- Nunca escribas URLs directamente en el HTML.
- Los enlaces se abren con `target="_blank"` y `rel="noopener noreferrer"`.
- Si decides usar módulos ES, entonces el portal debe servirse con un servidor local; no prometas que abrirá con doble clic.

---

## 7. Asistente de nomenclatura

### 7.1 Entradas

- **Año:** 4 dígitos (ej. `2026`).
- **Número correlativo:** 3 dígitos (ej. `001`).
- **Apellido del cliente:** texto (ej. `Gómez`).
- **Etapa/proceso:** lista `P1` a `P7`.
- **Tipo de documento:** `Acta`, `Ficha`, `Cronologia`, `Resumen`, `Contrato`, `BorradorEscrito`, `Reporte`, `Indice`.
- **Versión:** número (ej. `1`).
- **Extensión:** `.docx` o `.pdf`.

### 7.2 Salidas

```
Código:  EXP-2026-001
Archivo: EXP-2026-001_P4_BorradorEscrito_v1.docx
```

### 7.3 Reglas

- Mayúsculas, sin tildes ni ñ, separador guion bajo.
- El código cumple `^EXP-\d{4}-\d{3}$`.
- El nombre del archivo cumple `^EXP-\d{4}-\d{3}_P[1-7]_[A-Za-z]+_v\d+\.(docx|pdf)$`.
- Botón “Copiar código” y botón “Copiar nombre”.
- Texto de ayuda: “Este código se registra en el formulario de admisión de CryptPad, que es la fuente oficial.”
- Si el código no cumple el formato, muestra error inline y deshabilita los botones.
- No guardes el código ni el nombre en almacenamiento del navegador.

---

## 8. Biblioteca de prompts

Cada tarjeta debe tener: título, cuándo usarla, prompt completo, qué exigir en la salida y qué verificar. El botón “Copiar Prompt/Skill Validado” copia solo el prompt.

> **Fuente:** el prompt del PDF remite a la plantilla exacta del Apéndice C del SRS. Carga ese texto si está disponible. Las versiones siguientes son respaldo y deben marcarse como “versión de respaldo” si no coinciden con el Apéndice C.

### P1 — Analizar la entrevista

**Prompt:**
> Actúa como analista jurídico. De la transcripción o notas de la entrevista adjunta, extrae una ficha estructurada con: partes intervinientes, hechos preliminares, fechas relevantes y vacíos probatorios. Devuelve una tabla con cita de página o párrafo para cada hecho. Si un dato no consta, escribe “NO CONSTA”; no inventes información.

**Verificar:** que cada hecho tenga cita; que los vacíos estén marcados; que no haya partes o fechas inventadas.

### P2 — Cronología y resumen

**Prompt:**
> Construye una cronología ascendente del expediente adjunto. Para cada hito indica: fecha, hecho, documento de origen y página. Máximo 20 hitos. Marca las contradicciones entre documentos. Al final, genera un resumen ejecutivo de máximo 300 palabras con referencias a las fuentes. No agregues hechos que no estén en los documentos.

**Verificar:** que cada cita exista; que las fechas sean coherentes; que las contradicciones estén señaladas.

### P3 — Revisión formal de contrato

**Prompt:**
> Revisa el contrato adjunto contra la lista de cláusulas esenciales de la plantilla institucional. Devuelve una tabla con: cláusula, estado (presente / ausente / inconsistente), página, severidad (alta / media / baja) y recomendación. Señala discrepancias de fechas, montos y datos de las partes, incluida la cláusula de jurisdicción y la fecha de vigencia. No emitas opinión de fondo ni sustituyas al abogado.

**Verificar:** que las omisiones sean reales; que las páginas coincidan; que no confunda forma con fondo.

### P4 — Borrador DOCX

**Prompt:**
> Redacta un borrador preliminar de escrito legal usando únicamente la cronología validada y la plantilla institucional adjunta. Mantén el formato de títulos, tablas y citas. Marca con [VERIFICAR] todo dato que falte o que deba confirmar el abogado. Entrega el resultado en formato editable DOCX.

**Verificar:** formato, citas, datos de las partes, coherencia con la cronología y marcas [VERIFICAR].

---

## 9. Roles: vista previa, no autenticación

| Elemento | ACT-01 Paralegal | ACT-02 Abogado | ACT-03 Cliente |
|---|---|---|---|
| Pantalla inicial | Espacio de trabajo completo | Vista ejecutiva | Vista minimalista |
| Módulo 1 | Visible y editable | Visible, solo lectura | Solo botón de solicitud |
| Módulo 2 | Visible y editable | Visible, solo lectura | Oculto |
| Módulo 3 | Visible y editable | Visible, con aprobación | Solo comprobante |
| Asistente de nomenclatura | Visible | Oculto | Oculto |
| Prompts | Visible | Oculto | Oculto |
| Kanban / calendario | Visible | Visible | Oculto |
| `04_Borradores_Escritos` | Visible | Visible | Oculto |
| Botón “Listo para abogado” | Oculto | Visible | Oculto |

- Muestra siempre: “Vista previa de rol. Los permisos reales se aplican en CryptPad y Prudencia.ia.”
- Cambiar de rol no debe borrar el caso ni los estados de la sesión.

---

## 10. Accesibilidad y usabilidad

### 10.1 Criterios de aceptación

- `lang="es-VE"` en `<html>`.
- Un solo `<h1>` por pantalla; jerarquía de títulos correcta.
- Enlace “Saltar al contenido”.
- Landmarks: `header`, `nav`, `main`, `footer`.
- Navegación completa con Tab; foco visible de al menos 3 px.
- Todos los controles tienen etiqueta visible o `aria-label`.
- Contraste AA en texto normal y grande.
- Áreas táctiles de al menos 44 × 44 px.
- Estados no dependen solo del color: texto + icono.
- `aria-live="polite"` para “Prompt copiado” y errores.
- `prefers-reduced-motion` respetado.
- Impresión de checklist en una página, sin menús ni botones.

### 10.2 Prueba mínima antes de entregar

1. Abrir `index.html` con doble clic y verificar que no hay errores en consola.
2. Recorrer todo con Tab y Enter.
3. Copiar los 4 prompts y verificar el toast.
4. Generar el nombre `EXP-2026-001_P4_BorradorEscrito_v1.docx` y comparar.
5. Cambiar de rol y verificar que no aparecen datos ni funciones prohibidas.
6. Verificar que un enlace vacío muestra “Pendiente de configuración”.
7. Marcar las tres casillas y verificar que “Listo para abogado” se habilita.
8. Imprimir la checklist y confirmar que cabe en una página.
9. Revisar en DevTools que no hay `localStorage`, `sessionStorage`, cookies ni requests a APIs.

---

## 11. Modo demostración

- Caso: `EXP-2026-001 / INSP-CCS-2026-4419 — María Elena Gómez vs Logística del Sur C.A.`
- Materia: mercantil / contractual.
- Responsable: ACT-01.
- Etapa inicial: 1.
- Carpetas: `01_Admision`, `02_Recaudos_Probatorios`, `03_Analisis_IA`, `04_Borradores_Escritos`, `05_Plantillas_Institucionales`.
- Base de conocimiento en Prudencia.ia: Contrato Individual, Addendum, Extracto Bancario, Acta E y plantilla institucional del Apéndice C (pág. 53).
- Calendario: evento de audiencia/vencimiento con alerta configurada a 3 días (72 horas).
- Badge visible: “Modo demostración · sin datos persistidos”.
- Todos los enlaces de `config.js` deben estar cargados antes del ensayo.
- Si un enlace falla, el portal no debe romperse: muestra el estado deshabilitado y permite continuar con la narrativa.

---

## 12. Lo que NO debes construir

- Login, registro, recuperación de contraseña o gestión de usuarios.
- Base de datos, backend, API, serverless functions o variables de entorno.
- Formularios de admisión, carga de archivos o visor de documentos.
- Kanban, calendario, carpetas, editor de texto, chat o IA.
- Integración por iframe, scraping o automatización de CryptPad/Prudencia.ia.
- Analítica, cookies, píxeles de seguimiento o fuentes remotas obligatorias.
- Reportes oficiales, PDFs generados en el portal o firmas digitales.
- Cualquier pantalla que muestre códigos RF/RNF al usuario final.
- Persistencia del caso, de la checklist o del código en el navegador.

---

## 13. Criterio de terminado

El portal está terminado cuando:

1. Se abre desde una carpeta local sin build y sin errores.
2. Las 6 pantallas navegan sin recargar la página.
3. Los 7 procesos aparecen con su badge de herramienta y su acción.
4. El asistente de nomenclatura produce `EXP-2026-001` y `EXP-2026-001_P4_BorradorEscrito_v1.docx`.
5. Los 4 prompts se copian con un clic.
6. El selector de perfil cambia la vista sin persistir datos.
7. La checklist habilita “Listo para abogado” solo con las tres casillas marcadas.
8. La accesibilidad mínima se cumple y se puede demostrar con teclado.
9. El `README.md` explica cómo configurar los enlaces y qué no modificar.
10. La frase de defensa está visible: **“La IA propone; el paralegal verifica; el abogado firma.”**
