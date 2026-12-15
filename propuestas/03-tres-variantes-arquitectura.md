# Tres variantes de arquitectura para la solución Max Software

**Defensa y Diseño Final · 17 de diciembre de 2026 · NRC 16354 · 15 minutos · 4 expositores**

> Documento de decisión. No modifica el SRS ni el Documento de Visión: los interpreta para la puesta en escena del 17.
>
> Reemplaza la decisión de arquitectura de `01-tres-propuestas-portal.md` (que explora tres conceptos de UX del portal) y corrige el reparto de `02-guion-demo-15min.md` (cuya tabla de expositores suma 14:00, no 15:00). Ambos se conservan como material de detalle.
>
> **Concepto de hub:** `06-propuestas-hub.md` compara cinco formas de construir la Capa 1 y recomienda el híbrido “ruta guiada con consola de caso”. Este documento decide **la arquitectura**; `06` decide **la forma del portal**.

---

## 0. Decisión en una frase

**Construir la Variante C —portal estático a medida— y dejar A y B como planes de contingencia.** C es la única que cumple el prompt de 3 capas y maximiza identidad y usabilidad sin tocar el dato. A es la única 100 % blindada contra la objeción de “software propio”. B solo tiene sentido si el profesor prohíbe programar incluso la capa visual.

**Regla de corte:** si el miércoles 16 a las 18:00 el portal no está estable, se congela C y se presenta A con la página de inicio marca Max Software dentro de CryptPad.

---

## 1. Supuestos y fuentes

1. Las tres propuestas son **tres variantes de arquitectura/solución**, no tres diseños de pantallas.
2. **CryptPad y Prudencia.ia ya están configurados y demostrables** con el caso ficticio. El portal no existe aún.
3. El portal se posiciona como **capa de presentación y orquestación**, no como componente funcional del SI. No tiene backend, base de datos, autenticación, formularios ni almacenamiento de expedientes.
4. Se usa **un solo caso ficticio** en las tres herramientas para que la demo sea seguible.
5. El equipo tiene **tres días** (14, 15 y 16) y otras materias; el esfuerzo se mide en horas-persona totales.
6. El prompt completo está en `prompt.pdf` (4 páginas). La versión `prompt.txt` estaba truncada a 4.095 bytes; este documento se alinea con el PDF, que incluye la pantalla de selección de perfil, los tres módulos, la parametrización del caso piloto y el guion por criterios.

**Fuentes usadas:** `prompt.pdf`; `Defensa y Diseño final.pdf`; `SRSMaxSoftware.pdf` (§4, §5, §6, §8.1 y Apéndice C); `DVMaxSoftware.pdf` (págs. 4–8); `ResumenDiseñoactividades.pdf`; `ResumenDiseñoInterfaces.pdf`; transcripciones de clase 6, 7 y 8.

---

## 2. La regla que decide todo: el portal no toca el dato

### 2.1 La tensión que hay que resolver en voz alta

El SRS §8.1 (pág. 28) dice que la solución se basa en “la configuración e integración de componentes comerciales existentes **sin desarrollo de código fuente desde cero**”. El Documento de Visión (pág. 8) agrega: “Solo se utilizan aplicaciones comerciales existentes, que se configuran **sin desarrollo de software propio**”.

El prompt, en cambio, pide desarrollar un Portal Web Orquestador en Antigravity. Si el jurado lo interpreta como “programar un clon”, se comprometen los 2 puntos de demostración.

### 2.2 La respuesta defendible

> **El SI funcional sigue siendo 100 % COTS. El portal no implementa los procesos de negocio ni es el sistema de registro. Añade dos ayudas de interfaz —el generador de nomenclatura y la checklist de calidad— que apoyan RF-CodigoCaso/RF-InteroperabilidadDoc y el control de entrega, pero no sustituyen los RF de CryptPad ni de Prudencia.ia. No recibe, no transmite y no almacena contenido de expedientes.**

Es la misma lógica de una intranet de accesos: la intranet no “es” el sistema de facturación, solo lleva a él y ofrece una calculadora de nombres. El dato vive en CryptPad; el análisis vive en Prudencia.ia; el portal abre la herramienta correcta y prepara la nomenclatura.

**Matiz importante:** el prompt pide que el portal genere “el código oficial”. Para no convertirlo en un componente funcional, se distingue entre **generar el string** y **ser el sistema de registro**: el portal genera `EXP-2026-001` y el nombre del archivo; el código se vuelve oficial cuando se registra en el formulario de admisión de CryptPad, que es la fuente de verdad y quien garantiza la unicidad. Si el jurado exige literalmente que el portal sea el origen, se declara como “función de interfaz”, no como clon ni como repositorio.

### 2.3 Qué hace y qué no hace el portal

| El portal **sí** hace | El portal **no** hace |
|---|---|
| Enlazar a CryptPad y Prudencia.ia con URLs profundas | Autenticar usuarios ni gestionar contraseñas |
| Guiar las 3 etapas y los 7 procesos | Recibir formularios o cargar archivos |
| Generar el código normalizado y el nombre del archivo | Ser el sistema de registro del código; el registro oficial vive en CryptPad |
| Copiar prompts validados al portapapeles | Ejecutar IA ni llamar APIs de Prudencia.ia |
| Mostrar una lista de verificación imprimible | Generar el reporte oficial de entrega |
| Mostrar una vista previa por rol (informativa) | Aplicar permisos reales |
| Mostrar un estado de solo lectura escrito a mano | Almacenar estados, fechas o documentos |
| Declarar la arquitectura y la política de datos | Ser un repositorio, un Kanban o un calendario |

### 2.4 Dónde vive cada función real

| Función | Dónde vive el RF/RNF | Papel del portal |
|---|---|---|
| Código único del caso | CryptPad, formulario de admisión (RF-CodigoCaso) | Genera el string normalizado; el oficial se registra en CryptPad |
| Expediente y permisos | CryptPad (RF-GestionDocumental, RNF-ControlAccesoRol) | Enlace profundo a la carpeta; vista previa de rol |
| Kanban y alertas de 72 h | CryptPad (RF-TableroEstados, RF-AgendaPlazos) | Enlace; no calcula ni guarda alertas |
| Análisis, cronología y borrador | Prudencia.ia (RF-AnalisisEntrevista, RF-CronologiaHechos, RF-BorradorEscrito) | Copia el prompt; abre la herramienta |
| Reporte de entrega | Prudencia.ia / CryptPad (RF-ReporteEntrega) | Muestra la checklist; el reporte oficial se genera en la herramienta |
| Cifrado extremo a extremo | CryptPad (RNF-CifradoExtremo) | No participa en la cadena de datos |
| No entrenamiento de IA | Prudencia.ia (RNF-NoEntrenamientoIA) | No envía datos a la IA |

**Consecuencia:** si el jurado pregunta “¿entonces el portal implementa RF-CodigoCaso?”, la respuesta es “no: propone el formato; el código oficial nace y se registra en CryptPad”. Si pregunta “¿el portal rompe el cifrado?”, la respuesta es “no: el portal no está en la ruta del dato; abre la herramienta real en el navegador del usuario”.

---

## 3. Las tres variantes de un vistazo

| | **A. Federada sin portal** | **B. Portal no-code** | **C. Portal estático a medida** |
|---|---|---|---|
| Metáfora | “El expediente es la puerta” | “Una portada corporativa” | “El orquestador de enlaces” |
| Capas funcionales | 2 (CryptPad + Prudencia.ia) | 3 (portal + 2 herramientas) | 3 (portal + 2 herramientas) |
| Portal | No; página de inicio dentro de CryptPad | Sí; Google Sites, Notion o similar | Sí; HTML/CSS/JS estático |
| Código propio | Ninguno | Ninguno | HTML/CSS/JS, sin backend |
| Dónde vive el dato | CryptPad | CryptPad | CryptPad |
| Identidad visual | Baja o media (limitada por CryptPad) | Media (plantilla) | Alta (control total) |
| Usabilidad guiada | Media | Media | Alta |
| Encaje con el prompt de 3 capas | Bajo | Medio | Alto |
| Encaje literal con “sin desarrollo” | Alto | Alto | Medio; requiere justificación |
| Esfuerzo estimado | 4–6 h | 6–10 h | 12–18 h |
| Riesgo de ejecución | Bajo | Medio | Medio |
| Riesgo de objeción del jurado | Bajo por código; alto por no cumplir el prompt | Bajo por código; medio por proveedor extra | Medio por “software propio”; bajo si se argumenta |
| Cuándo elegirla | Si no hay portal o el profesor prohíbe programar | Si se prohíbe programar pero se exige capa visual | **Recomendada** si el prompt manda y hay 12–18 h |

---

## 4. Variante A — Federada sin portal

### 4.1 Idea

No hay portal externo. **CryptPad es la puerta y el expediente.** Se crea una página de inicio dentro del drive —un documento de texto enriquecido con el logo, las 3 etapas y los enlaces— y se fija como primer acceso del espacio del bufete. Prudencia.ia se abre desde esa página con un enlace directo. La integración sigue siendo el intercambio manual de PDF/DOCX.

### 4.2 Arquitectura

```
Cliente / Paralegal / Abogado
            │
            ▼
┌─────────────────────────────────────────────┐
│ CryptPad (capa generalista y repositorio)   │
│ Inicio · Formulario · Carpetas · Kanban     │
│ Calendario · Biblioteca de prompts          │
│  → enlace directo a Prudencia.ia            │
└──────────────────┬──────────────────────────┘
                   │ PDF/DOCX manual
                   ▼
┌─────────────────────────────────────────────┐
│ Prudencia.ia (capa especializada)           │
│ P1 Entrevista · P2 Cronología · P3 Contrato │
│ P4 Borrador DOCX · Reporte P7               │
└─────────────────────────────────────────────┘
```

### 4.3 Flujo de valor

`P5 Admisión → P6 Carpeta → P1 Entrevista → P2 Cronología → P3 Contrato → P4 Borrador → P6 Retorno → P7 Kanban, plazos y entrega`.

### 4.4 Qué gana y qué pierde

**Gana:** cumplimiento literal del SRS/DV; cero código; cero riesgo de clon; toda la demo ocurre en las herramientas reales; es la opción más rápida de preparar.

**Pierde:** no cumple la Capa 1 del prompt; la identidad visual queda limitada por la instancia de CryptPad (si es `cryptpad.fr` público, no se puede cambiar logo ni paleta de toda la interfaz); la usabilidad depende de la UI de CryptPad; el jurado puede ver “dos herramientas sueltas” en lugar de una suite; la generación de códigos y nombres queda manual o dentro de un documento.

### 4.5 Esfuerzo y cuándo elegirla

- **4–6 h:** página de inicio, biblioteca de prompts, convención de nombres, permisos por rol, ensayo.
- **Elegirla si:** el profesor prohíbe cualquier código, el portal no está listo el 16, o se prioriza blindar los 2 puntos de demo por encima de identidad y usabilidad.

---

## 5. Variante B — Portal no-code

### 5.1 Idea

Se agrega una capa visual sin programar: un sitio en **Google Sites, Notion, Canva Sites** o incluso una página de CryptPad. Tiene logo, paleta, tres secciones (Admisión, Análisis, Entrega), botones a las herramientas y una tabla de prompts. No hay backend ni base de datos.

### 5.2 Arquitectura

```
┌─────────────────────────────────────────────┐
│ Capa 1 · Portal no-code (Google Sites/Notion)│
│ Identidad · 3 etapas · botones · prompts    │
│ Sin datos · sin login · sin formularios     │
└───────────────┬─────────────────────────────┘
                │ enlaces HTTPS
      ┌─────────┴─────────┐
      ▼                   ▼
┌───────────────┐   ┌───────────────────┐
│ CryptPad      │   │ Prudencia.ia      │
│ P5 · P6 · P7  │◄─►│ P1 · P2 · P3 · P4 │
│ dato cifrado  │   │ análisis IA       │
└───────────────┘   └───────────────────┘
```

### 5.3 Qué gana y qué pierde

**Gana:** capa visual e identidad sin escribir código; encaja literalmente con “sin desarrollo”; se monta rápido; no toca el dato.

**Pierde:** la identidad queda limitada por la plantilla; el control de accesibilidad es el del proveedor; no hay generador real de códigos/nombres salvo fórmulas o tablas externas; **agrega un tercer proveedor en runtime** (Google/Notion), y el enunciado valora la “menor cantidad de proveedores”; el enlace puede quedar bloqueado por políticas del aula; el jurado puede percibirlo como una página web genérica y no como una suite.

### 5.4 Esfuerzo y cuándo elegirla

- **6–10 h:** sitio, logo, tres secciones, tabla de prompts, enlaces, prueba.
- **Elegirla si:** se prohíbe programar pero se exige una capa visual; o si el equipo no tiene a nadie que pueda construir HTML/CSS/JS en tres días.
- **Advertencia:** no es la mejor relación esfuerzo/beneficio. Si se prohíbe el código, A es más simple y más coherente que agregar un tercer proveedor solo para una portada.

---

## 6. Variante C — Portal estático a medida (recomendada)

### 6.1 Idea

Un sitio estático de 5–6 pantallas, construido en Antigravity y entregado como HTML/CSS/JS sin build obligatorio. Se puede abrir desde una carpeta local o publicar en GitHub Pages/Netlify. **No tiene backend, no tiene base de datos, no tiene login, no recibe archivos y no guarda datos de casos.** Su única función es reducir la carga cognitiva del paralegal y dar identidad a la suite.

### 6.2 Arquitectura

```
                         ┌──────────────────────────────────┐
                         │ CAPA 1 · Portal estático         │
                         │ identidad · guía · enlaces       │
                         │ NO recibe ni almacena datos      │
                         └───────────────┬──────────────────┘
                                         │ deep links HTTPS
              ┌──────────────────────────┴──────────────────────────┐
              ▼                                                     ▼
┌──────────────────────────────┐                     ┌──────────────────────────────┐
│ CAPA 2 · CryptPad            │                     │ CAPA 3 · Prudencia.ia        │
│ P5 · P6 · P7                 │  PDF/DOCX manual    │ P1 · P2 · P3 · P4            │
│ expediente oficial cifrado   │ ◄─────────────────► │ análisis IA · sin entrenar   │
└──────────────────────────────┘                     └──────────────────────────────┘
```

**Frontera de datos:** el portal no está en la ruta del expediente. El navegador del usuario abre CryptPad o Prudencia.ia directamente; el portal solo conoce la URL y, como mucho, el código de caso que el usuario escribe en memoria.

### 6.3 Mapa de pantallas

| # | Pantalla | Contenido | Herramienta destino |
|---|---|---|---|
| 1 | Selección de perfil | Cliente: botón único “Iniciar Solicitud de Consulta Legal”. Paralegal: espacio completo con los 7 procesos. Abogado: Kanban, calendario y `04_Borradores_Escritos` | — |
| 2 | Caso activo | Cabecera con código `EXP-2026-001`, materia, responsable, etapa y vencimiento; stepper de 3 etapas | — |
| 3 | Etapa 1 — Admisión y expediente | Formulario cifrado, carpeta, Índice Maestro y asistente de nomenclatura | CryptPad |
| 4 | Etapa 2 — Análisis jurídico IA | Ficha de entrevista, cronología, revisión de contrato y borrador DOCX | Prudencia.ia |
| 5 | Etapa 3 — Control y entrega | Kanban, calendario con alerta de 72 h, reporte y checklist de calidad | CryptPad + Prudencia.ia |
| 6 | Cierre | Checklist de 3 puntos obligatorios y comprobante de entrega imprimible | CryptPad |

Todas las tarjetas de acción muestran **estado** (hecho / pendiente / bloqueado), **badge de herramienta** (CryptPad / Prudencia.ia) y **una sola acción principal**, para cumplir el principio de consistencia del prompt.

Opcional: un modal de **biblioteca de prompts** con las cuatro tarjetas P1–P4 y botón “Copiar”. No es una pantalla adicional; se abre desde cualquier etapa.

### 6.4 Contrato de integración

| Elemento | Regla |
|---|---|
| Formato de intercambio | PDF para lectura y evidencia; DOCX para borradores editables |
| Caso piloto | `EXP-2026-001 / INSP-CCS-2026-4419 — María Elena Gómez vs Logística del Sur C.A.` |
| Código de caso | `EXP-AAAA-NNN` (ej. `EXP-2026-001`); el oficial se registra en CryptPad |
| Nombre de archivo | `CÓDIGO_Pn_TipoDocumento_vN.ext` |
| Ejemplo | `EXP-2026-001_P4_BorradorEscrito_v1.docx` |
| Carpetas CryptPad | `01_Admision`, `02_Recaudos_Probatorios`, `03_Analisis_IA`, `04_Borradores_Escritos`, `05_Plantillas_Institucionales` |
| Custodia | La carpeta de CryptPad es la fuente oficial; el portal no replica archivos |
| Versión | `v1`, `v2`, …; nunca “final”, “final2”, “bueno” |
| Retorno | Todo DOCX generado en Prudencia.ia vuelve a `04_Borradores_Escritos` en CryptPad |
| Verificación | Cada salida de IA se contrasta con documento y página antes de pasar a la siguiente etapa |

### 6.5 Matriz de roles (vista previa, no autenticación)

| Capacidad | ACT-01 Asistente Legal | ACT-02 Abogado Supervisor | ACT-03 Cliente |
|---|---|---|---|
| Ver el recorrido completo | Sí | Sí, en modo revisión | No |
| Crear caso y carpeta | Sí | No | No |
| Cargar documentos | Sí | No | Solo recaudos solicitados |
| Ejecutar prompts de IA | Sí | No | No |
| Aprobar borrador | No | Sí | No |
| Ver comprobante | Sí | Sí | Sí |
| Ver alertas de plazos | Sí | Sí | No |

**Vistas del prompt:** el Cliente ve una pantalla minimalista con un único botón (“Iniciar Solicitud de Consulta Legal”); el Abogado Supervisor ve una vista ejecutiva con Kanban, calendario y `04_Borradores_Escritos`; el Paralegal ve el espacio completo con los 7 procesos y ambos módulos de análisis.

> **Nota para la defensa:** el SRS etiqueta a ACT-02 y ACT-03 como “secundarios”. Según la clase 8, “secundario” es un rol de soporte/mantenimiento, no un usuario operativo. En la narrativa conviene decir “roles humanos operativos; ACT-01 es el primario del flujo, ACT-02 y ACT-03 son usuarios del sistema con permisos distintos”. No hace falta reescribir el SRS a estas alturas; sí conviene tener la frase lista.

### 6.6 Identidad y usabilidad

#### Identidad

| Elemento | Definición |
|---|---|
| Logotipo | “M” geométrica modular, trazo grueso, sin degradados; si no hay logo oficial, usarla como marca temporal |
| Naranja/ámbar | `#D97706` para acentos, iconos y acciones; no para texto corrido sobre blanco |
| Naranja oscuro | `#B45309` para enlaces y texto que necesite contraste AA |
| Marrón oscuro | `#3E2723` para texto principal y cabeceras |
| Crema/arena | `#FAF8F5` para fondo general |
| Blanco | `#FFFFFF` para tarjetas y superficies |
| Tipografía | Inter o Source Sans 3; 16 px base, 1.5 de interlineado; títulos 600, cuerpo 400 |
| Iconografía | Línea, 24 px, trazo 1.75; una sola familia |
| Tono | Formal, claro, español jurídico sin tecnicismos: “Abrir expediente”, no “Ejecutar RF-GestionDocumental” |

**Contraste:** `#3E2723` sobre `#FAF8F5` supera 10:1. `#D97706` sobre blanco ronda 3:1, así que se reserva para elementos gráficos y texto grande; para texto normal se usa `#B45309` o el marrón.

#### Perfiles de usuario

| | ACT-01 Asistente Legal | ACT-02 Abogado Supervisor | ACT-03 Cliente |
|---|---|---|---|
| Edad y formación | 24–40, técnico superior o universitario | 35–60, abogado en ejercicio | 25–65, formación variable |
| Familiaridad TI | Alta en ofimática, media en herramientas colaborativas | Media; usa correo y PDF | Baja a media; usa móvil y mensajería |
| Dispositivo y lugar | Laptop Windows, oficina con internet variable | Laptop Windows o Mac, oficina y casa | Móvil, casa o trabajo |
| Carga de trabajo | 6–8 casos simultáneos | Revisa de noche y antes de audiencias | Un caso a la vez |
| Necesidad principal | Rapidez y nombres correctos | Resumen y aprobación en pocos clics | Claridad y comprobante |
| Respuesta de diseño | Stepper, atajos, generador de nombres | Bandeja de revisión y alertas | Lenguaje simple y comprobante descargable |

#### Los cinco principios, con evidencia en pantalla

| Principio | Cómo se ve | Dónde se demuestra |
|---|---|---|
| Simplicidad | Una ruta de 3 etapas; una acción principal por pantalla | Bienvenida y etapa 1 |
| Estructura | La secuencia sigue P5 → P6 → P1 → P2 → P3 → P4 → P6 → P7 | Recorrido completo |
| Consistencia | Misma tarjeta, mismo badge de herramienta, mismo botón | Etapas 1, 2 y 3 |
| Tolerancia | Códigos y nombres generados; listas desplegables; bloqueos explicados | Generador de nombres |
| Accesibilidad | Contraste AA, foco visible, navegación por teclado, 44 px de área táctil | Prueba con teclado |

#### Prueba de usabilidad en 2 horas

1. Reclutar 3 personas que representen a los tres actores (pueden ser compañeros de otra carrera).
2. Darles 3 tareas: crear un caso, encontrar el prompt de cronología, ubicar el vencimiento de 72 h.
3. Medir: éxito sí/no, tiempo, errores y satisfacción de 1 a 5.
4. Corregir al menos los dos hallazgos más graves antes del 17.

Con eso la diapositiva de usabilidad no dice “aplicamos los principios”: muestra **tres usuarios, tres tareas y tres resultados**.

#### Accesibilidad mínima verificable

- Contraste AA en todo texto.
- Foco visible en todos los controles.
- Navegación completa con Tab y Enter.
- `aria-label` en iconos y botones.
- `lang="es-VE"` en el documento.
- Respetar `prefers-reduced-motion`.
- Mensajes de estado con `aria-live="polite"`.

### 6.7 Qué se demuestra en los 15 minutos

| Min | Quién | Criterio rúbrica | Pantalla | Qué hace |
|---|---|---|---|---|
| 0:00–1:15 | Gilberto | Arquitectura 1.00 | Diagrama cliente-nube | HTTPS/TLS, cifrado E2E en CryptPad, aislamiento en Prudencia.ia, flujo P5–P7 y estructuras: carpetas, Índice Maestro, Kanban y calendario |
| 1:15–1:45 | Cristian | Identidad 0.25 | Portal: selección de perfil | Logo, paleta, tipografía y guía de estilo aplicada al portal, al formulario de CryptPad y a la plantilla DOCX |
| 1:45–2:15 | Carlos | Usabilidad 0.25 | Portal: perfiles y 5 principios | ACT-01/02/03; simplicidad, estructura, consistencia, tolerancia y accesibilidad; generador de nomenclatura y listas cerradas |
| 2:15–2:30 | Cristian | Transición | Portal: caso activo | Ingresa `EXP-2026-001`; muestra las 3 etapas, badges y estados |
| 2:30–5:30 | Pareja 1: Cristian y Carlos | Demo 2.00 | CryptPad | P5 admisión, P6 carpeta/permisos/Índice Maestro, P7 Kanban y calendario con alerta de 72 h |
| 5:30–9:30 | Pareja 2: Johnny y Gilberto | Demo 2.00 | Prudencia.ia | P1 entrevista, P2 cronología con citas, P3 contrato (cláusula de jurisdicción y fecha de vigencia), P4 borrador DOCX |
| 9:30–13:00 | Johnny + equipo | Flujo 0.50 | CryptPad + Prudencia.ia | El DOCX vuelve a `04_Borradores_Escritos`, se versiona, se actualiza el Kanban a “Listo para abogado” y el supervisor revisa |
| 13:00–15:00 | Gilberto + equipo | Cierre | Todas | Tres cifras, frase de cierre y despedida |

**Reparto real:** Gilberto 4:15 · Cristian 3:15 · Carlos 3:00 · Johnny 4:30. Los cuatro hablan; el portal consume 1:15 y las herramientas reales 11:00.

**Si el portal no está listo:** los segmentos 1:15–2:30 se muestran con capturas y se suman 0:45 a la demo de herramientas. La exposición sigue cerrando en 15:00.

### 6.8 Especificación técnica mínima

```
portal/
├── index.html          # una sola página con rutas por hash
├── styles.css          # tokens de color, tipografía y componentes
├── app.js              # navegación, generador de nombres, copiar prompts
├── config.js           # URLs de CryptPad y Prudencia.ia (editable)
└── assets/             # logo, iconos, capturas de contingencia
```

- Sin frameworks, sin build obligatorio, sin dependencias externas críticas. Fuentes del sistema si el aula no tiene internet.
- Despliegue en GitHub Pages, Netlify o Vercel; **también debe abrir con doble clic desde una carpeta local**.
- Sin `localStorage` para datos de casos. Como máximo, preferencias de interfaz (rol elegido, etapa) y con botón de borrado.
- Enlaces con `target="_blank"` y `rel="noopener noreferrer"`.
- Si un enlace no está configurado, el botón se muestra deshabilitado con “Pendiente de configuración”, nunca con un error.

**Generador de nombres:** el portal genera `EXP-AAAA-NNN` y el nombre del archivo (`EXP-2026-001_P4_BorradorEscrito_v1.docx`). El usuario lo copia y lo registra en el formulario de CryptPad, que es el sistema de registro y quien garantiza la unicidad. El portal no almacena el código ni los datos del caso.

**Prompts:** cuatro tarjetas P1–P4 con botón “Copiar” y una nota: *“La IA propone; el paralegal verifica; el abogado firma.”*

### 6.9 Riesgos y mitigación

| Riesgo | Mitigación |
|---|---|
| Se percibe como software propio o clon | Primera diapositiva: “capa de orquestación, cero lógica de negocio, cero datos”. Mostrar que no hay formularios, carpetas, Kanban ni calendario propios |
| Se percibe que almacena datos | Etiqueta permanente “vista demostrativa, sin datos persistidos”; el portal no tiene backend ni cookies |
| Se rompe el cifrado extremo a extremo | El portal no está en la cadena de datos: abre la herramienta real en el navegador |
| El selector de rol se siente falso | Se presenta como “vista previa por perfil”, no como autenticación; los permisos reales están en CryptPad/Prudencia |
| No se termina en 3 días | Congelar 5–6 pantallas; reutilizar un solo componente de tarjeta; go/no-go el 16 a las 18:00 |
| El portal se come la demo | Regla del minuto: máximo 3 de los 15 minutos; las herramientas reales tienen 11:00 |
| Un enlace falla en vivo | Pestañas abiertas de antemano; video de respaldo; capturas en `assets/` |

### 6.10 Alineación punto por punto con el prompt

| Requisito del prompt | Cómo lo cumple la Variante C |
|---|---|
| Ecosistema operativo en 3 capas | Portal + CryptPad + Prudencia.ia, con frontera de datos explícita |
| Sin desarrollo de código desde cero | El SI funcional es COTS; el portal solo añade interfaz y nomenclatura, no procesos ni datos |
| Sin clonar CryptPad ni Prudencia.ia | El portal no tiene formularios, carpetas, Kanban, calendario ni IA propios |
| Portal en Antigravity | HTML5 + CSS3 + JavaScript vanilla; archivos estáticos generados/asistidos en Antigravity |
| Identidad Max Software | Logo, paleta `#D97706 / #3E2723 / #FAF8F5 / #FFFFFF`, tipografía sans-serif |
| Selección de perfil ACT-01/02/03 | Cliente con botón único de solicitud; paralegal con los 7 procesos; abogado con Kanban, calendario y `04_Borradores_Escritos` |
| Guía de los 7 procesos P1–P7 | 3 etapas y tarjetas por proceso, con estado y badge de herramienta |
| Nomenclatura estandarizada | Generador `EXP-AAAA-NNN` y nombre de archivo; el registro oficial se confirma en CryptPad |
| Prompts validados en un clic | Cuatro tarjetas P1–P4 con botón “Copiar Prompt/Skill Validado” |
| Intercambio PDF/DOCX | Contrato de integración, versionado y retorno a `04_Borradores_Escritos` |
| Formulario cifrado, carpetas, Índice Maestro | Enlaces profundos a CryptPad; el portal no replica esas estructuras |
| Kanban y calendario con alertas de 72 h | Enlaces profundos; la alerta real se calcula en CryptPad |
| P1–P4 y reporte P7 en Prudencia.ia | Enlaces y prompts; el análisis y el reporte se ejecutan en Prudencia.ia |
| Checklist de control de calidad | Casillas de citas verificadas, formato DOCX/PDF e índice actualizado antes de “Listo para abogado” |
| Sin códigos SRS en la interfaz | Lenguaje jurídico natural; los códigos quedan en la documentación, no en botones |
| 5 principios de diseño | Simplicidad, estructura, consistencia, tolerancia y accesibilidad con evidencia en pantalla |
| 100 % web, sin backend complejo | Sitio estático; se abre localmente o se publica en un hosting estático |

---

## 7. Comparación y decisión

### 7.1 Matriz cualitativa

| Criterio | A | B | C |
|---|---|---|---|
| Cumple el prompt de 3 capas | Bajo | Alto | **Alto** |
| Cumple literalmente “sin desarrollo” | **Alto** | **Alto** | Medio; requiere justificación |
| Identidad visual (0.25) | Bajo | Medio | **Alto** |
| Usabilidad guiada (0.25) | Medio | Medio | **Alto** |
| Demostración con herramientas (2.0) | **Alto** | **Alto** | **Alto** |
| Flujo de valor (0.5) | **Alto** | Medio | **Alto** |
| Arquitectura (1.0) | Medio: 2 capas | **Alto**: 3 capas | **Alto**: 3 capas |
| Esfuerzo en 3 días | **Bajo** | Medio | Medio-alto |
| Riesgo de objeción | Bajo por código; alto por prompt | Bajo por código; medio por proveedor | Medio por “software propio”; bajo si se argumenta |
| Proveedores en runtime | 2 | 3 | 2–3 (si se abre local, 2) |

### 7.2 Árbol de decisión

1. **¿El profesor prohíbe cualquier código propio?** → A.
2. **¿Prohíbe programar pero exige una capa visual?** → B.
3. **¿El prompt manda y el equipo tiene 12–18 h?** → C.
4. **¿El portal no está estable el 16 a las 18:00?** → congelar C y presentar A con la página de inicio marca Max Software dentro de CryptPad.

### 7.3 Recomendación

**C.** Es la única variante que cumple el prompt de 3 capas, defiende la identidad y la usabilidad con evidencia visual y mantiene la demo donde se juegan los 2 puntos: CryptPad y Prudencia.ia. Su único riesgo real es argumentativo, y se neutraliza con la regla “el portal no toca el dato” y con la tabla de “dónde vive cada función real”.

**No recomendamos B como primera opción:** agrega un tercer proveedor, limita la identidad y no da el control de accesibilidad de C. Solo tiene sentido como concesión si el profesor prohíbe programar.

**A es el seguro:** no es la propuesta más vistosa, pero es la más difícil de objetar y la única que se puede montar en una tarde si algo falla.

---

## 8. Trazabilidad rúbrica → evidencia

| Punto | Peso | Qué lo sustenta | Dónde se ve el 17 |
|---|---|---|---|
| Arquitectura y flujo de valor | 1.0 | Diagrama de 3 capas, tabla de intercambio PDF/DOCX, enlaces reales | Minutos 0:00–1:15 y cierre |
| Identidad | 0.25 | Logo, paleta, tipografía, componentes y tono | Minutos 1:15–1:45 |
| Usabilidad | 0.25 | 3 perfiles, 5 principios aplicados, prueba con 3 usuarios | Minutos 1:45–2:15 |
| Demostración con las herramientas | 2.0 | CryptPad para P5–P7 y Prudencia.ia para P1–P4, en vivo, con caso ficticio | Minutos 2:30–9:30 |
| Flujo de valor | 0.5 | Caso único de punta a punta, salida DOCX y retorno al repositorio | Minutos 9:30–13:00 |

**Recordatorio:** la rúbrica pide “demostración de cada componente”. Hay que mostrar CryptPad y Prudencia.ia por separado, no solo el flujo integrado. El guion lo hace.

---

## 9. Correcciones al material actual antes del 17

| # | Hallazgo | Corrección |
|---|---|---|
| 1 | `prompt.txt` está truncado a 4.095 bytes; el PDF sí está completo | Usar `prompt.pdf` (4 páginas) como fuente de verdad; no citar el `.txt` |
| 2 | El SRS/DV dicen “sin desarrollo propio” y el prompt pide un portal | Añadir una diapositiva “Qué es y qué no es el portal”; usar la tabla de la sección 2.3 |
| 3 | ACT-02 y ACT-03 figuran como “secundarios” en el SRS | En la narrativa: “roles humanos operativos; ACT-01 primario del flujo, ACT-02/03 con permisos distintos”. No reescribir el SRS |
| 4 | El guion `02` reparte 14:00 y no sigue el reparto del prompt | Usar el guion `05-guion-defensa-15min-v2.md`, alineado con los criterios y responsables del PDF |
| 5 | `01` asume tres conceptos de portal, no tres arquitecturas | Este documento toma la decisión de arquitectura; `01` queda como detalle de UX para C |
| 6 | Si CryptPad es la instancia pública, no permite branding completo | No prometer identidad total en A; en C la identidad vive en el portal |
| 7 | El criterio “menor cantidad de proveedores” del enunciado | C puede abrirse localmente y evitar un tercer proveedor; B lo agrega |
| 8 | La demo de 15 min puede desbordarse | Ensayo cronometrado ×2 y plan de recorte: saltar P1 o P3 si el reloj llega a 8:30 |
| 9 | El prompt usa el caso `EXP-2026-001 / INSP-CCS-2026-4419` y el código `EXP-AAAA-NNN` | Cambiar el caso, el código y la nomenclatura en portal, guion y capturas |
| 10 | El prompt dice que el portal genera “el código oficial” | Generar el string en el portal y registrarlo en CryptPad; declararlo “función de interfaz”, no sistema de registro |
| 11 | Los prompts deben ser los del Apéndice C del SRS | Transcribir el texto exacto; las tarjetas del Anexo C son respaldo, no sustituto |

---

## 10. Plan de trabajo 14–16 de diciembre

| Día | Objetivo | Entregable |
|---|---|---|
| Lun 14 | Decidir variante, congelar alcance, asignar responsabilidades, verificar cuentas y enlaces | Decisión escrita y caso `EXP-2026-001` |
| Mar 15 | Construir las 5–6 pantallas de C, prompts, generador de nombres y enlaces; corrida de punta a punta | Portal estable + primera demo completa |
| Mié 16 | Prueba con 3 usuarios, corregir los 2 hallazgos graves, ensayo cronometrado ×2, grabar video de respaldo | Guion cerrado + video + go/no-go a las 18:00 |
| Jue 17 | Ensayo técnico en el aula, verificar proyector e internet | Demo de 15:00 |

**Checklist de contingencia:** PDF de diapositivas en pendrive y en el correo; video descargado en el equipo; pestañas abiertas; sesiones iniciadas; cronómetro visible; los cuatro con la misma camisa o chaqueta.

---

## Anexo A — Caso ficticio único

**EXP-2026-001 / INSP-CCS-2026-4419 — María Elena Gómez vs Logística del Sur C.A.**

- Partes: María Elena Gómez (cliente) y Logística del Sur C.A. (contraparte).
- Materia: mercantil / contractual.
- Documentos del expediente: Contrato Individual, Addendum, Extracto Bancario, Acta E y plantilla institucional de escrito jurídico del Apéndice C (pág. 53).
- Hallazgos de la revisión formal (P3): omisión de la cláusula de jurisdicción y discrepancia en la fecha de vigencia del contrato.
- Carpetas CryptPad: `01_Admision`, `02_Recaudos_Probatorios`, `03_Analisis_IA`, `04_Borradores_Escritos`, `05_Plantillas_Institucionales`.
- Calendario: el equipo debe fijar la fecha de audiencia/vencimiento en CryptPad y verificar que la alerta de 72 horas se active durante la semana de la demo. No inventar una fecha distinta a la configurada.

## Anexo B — Nomenclatura

| Elemento | Formato | Ejemplo |
|---|---|---|
| Código de caso | `EXP-AAAA-NNN` | `EXP-2026-001` |
| Archivo | `CÓDIGO_Pn_TipoDocumento_vN.ext` | `EXP-2026-001_P4_BorradorEscrito_v1.docx` |
| Carpeta raíz | `CÓDIGO - Apellido, Nombre` | `EXP-2026-001 - Gómez, María Elena` |
| Subcarpetas | `01_Admision` · `02_Recaudos_Probatorios` · `03_Analisis_IA` · `04_Borradores_Escritos` · `05_Plantillas_Institucionales` | — |

## Anexo C — Tarjetas de prompt

> El prompt del PDF remite a la **plantilla exacta del Apéndice C del SRS**. Estas son versiones de respaldo para el portal si el texto exacto no se transcribe a tiempo; no las presentes como si fueran las del SRS sin verificar.

| Proceso | Prompt (resumen) | Qué exigir en la salida | Qué verificar antes de usar |
|---|---|---|---|
| P1 Entrevista | “Actúa como analista jurídico. De la transcripción adjunta extrae partes, hechos, fechas y vacíos probatorios.” | Tabla con cita de página y columna “no consta” | Que no invente hechos ni fechas |
| P2 Cronología | “Construye una cronología ascendente con fecha, hecho, documento y página. Máximo 20 hitos.” | Citas verificables y contradicciones marcadas | Que cada cita exista en el documento |
| P3 Contrato | “Revisa el contrato contra esta lista de cláusulas y devuelve hallazgos con severidad y página.” | Severidad, cláusula, página, recomendación | Que las omisiones sean reales; incluir jurisdicción y fecha de vigencia |
| P4 Borrador | “Redacta un borrador con esta plantilla usando solo la cronología validada. Marca [VERIFICAR] donde falte información.” | DOCX editable con citas entre corchetes | Formato, citas y datos de las partes |

## Anexo D — Preguntas probables del jurado

1. **¿No contradice el SRS construir un portal?** No: el SRS prohíbe desarrollar el SI desde cero. El portal no ejecuta los procesos, no almacena datos y no sustituye a las herramientas; es una capa de acceso e identidad con dos ayudas de interfaz: nomenclatura y checklist.
2. **¿No es un clon de CryptPad?** No. No tiene formularios, ni carpetas, ni tablero, ni calendario propios. Solo enlaces, prompts, nomenclatura y checklist.
3. **¿El portal implementa RF-CodigoCaso?** Genera el string normalizado y lo copia; el registro oficial y la unicidad viven en el formulario de CryptPad. Es una función de interfaz, no el sistema de registro.
4. **¿Dónde están los datos del cliente?** En la carpeta cifrada de CryptPad y en el espacio privado de Prudencia.ia. El portal no los recibe.
5. **¿Cómo se garantiza el cifrado extremo a extremo si hay un portal?** Porque el portal no participa en la cadena de datos: abre la herramienta real en el navegador del usuario.
6. **¿Qué pasa si la IA se equivoca?** El flujo incluye verificación obligatoria de citas y aprobación del abogado; la IA propone, no decide.
7. **¿Cómo demuestran usabilidad?** Con tres perfiles, tres tareas, métricas de éxito y tiempo, y dos correcciones aplicadas.
8. **¿Cuál es el flujo de valor exacto?** P5 → P6 → P1 → P2 → P3 → P4 → P6 → P7, con intercambio DOCX/PDF y retorno a `04_Borradores_Escritos`.
9. **¿Qué falta para producción?** Autenticación federada, convenio con los proveedores, piloto con usuarios reales y plan de continuidad.
