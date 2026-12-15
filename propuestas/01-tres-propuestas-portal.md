# Tres propuestas para la Capa 1 del ecosistema Max Software

**Portal Orquestador — Defensa y Diseño Final**
17 de diciembre de 2026 · NRC 16354 · 15 minutos · 4 expositores

> **⚠ DOCUMENTO SUPERADO (14 dic 2026).** La decisión de arquitectura vive en `03-tres-variantes-arquitectura.md`; la especificación del portal, en `04-prompt-antigravity.md`; el guion vigente, en `05-guion-defensa-15min-v2.md`. Este archivo queda como detalle de UX de la Variante C. **Su caso ficticio (`MAX-2026-0147`) y su nomenclatura (`MAX-AAAA-NNNN`) están obsoletos:** el caso oficial es `EXP-2026-001 / INSP-CCS-2026-4419 — María Elena Gómez vs Logística del Sur C.A.` y el formato es `EXP-AAAA-NNN` / `EXP-2026-001_P4_BorradorEscrito_v1.docx`.

> Documento de trabajo. No modifica el SRS ni el Documento de Visión: los interpreta para la puesta en escena del 17.

---

## 0. Supuestos de trabajo

No hubo consulta previa, así que estas son las decisiones asumidas. Si alguna falla, se corrige sin rehacer la estructura.

1. Las **3 propuestas son 3 conceptos de Capa 1** (el portal), no tres arquitecturas distintas: la arquitectura de 3 capas ya está aprobada en el SRS y cambiarla sería contraproducente.
2. El portal se construye **estático** (HTML5 + CSS3 + JavaScript vanilla), sin backend, sin base de datos y **sin almacenar datos de casos**.
3. El entregable es **documento + guion de exposición**; el prototipo navegable es el siguiente paso natural.
4. **No hay activos confirmados** (instancia de CryptPad, cuenta de Prudencia.ia, logotipo). Todas las propuestas incluyen plan de contingencia.
5. Se usa **un solo caso ficticio** en las tres herramientas para que la demo sea seguible.
6. El equipo tiene **3 días** (14, 15 y 16) y otras materias; el esfuerzo se mide en horas-persona totales, no por integrante.

---

## 1. Reglas de juego que ninguna propuesta puede romper

| Restricción | Fuente | Implicación para el portal |
|---|---|---|
| Sin desarrollo de código fuente desde cero | SRS §8.1, pág. 28; DV pág. 8 | El portal es capa de orquestación e identidad, **no un componente funcional** del SI |
| La demostración se hace con las herramientas elegidas | Rúbrica, 2.0 pts | Al menos 9 de los 15 minutos ocurren dentro de CryptPad y Prudencia.ia |
| 3 actores: ACT-01, ACT-02, ACT-03 | SRS §8.1 | Toda pantalla declara para quién es y qué puede hacer ese perfil |
| 7 procesos P1–P7 | SRS §4 | Se recorren sin mostrar códigos técnicos (RF-01, RNF-02) en la interfaz |
| Cifrado extremo a extremo y no entrenamiento | RNF-CifradoExtremo, RNF-NoEntrenamientoIA | El portal no recibe, no transmite ni guarda contenido de expedientes |
| 15 minutos, todos exponen | Rúbrica | El portal se usa en transiciones; el guion está cerrado y cronometrado |
| 5 principios de diseño de interfaces | Material de la unidad de Diseño | Se demuestran en pantalla, no se declaran en una diapositiva |

### Las tres reglas que hacen defendible el portal

1. **Regla de la capa.** El portal no ejecuta ningún proceso de negocio: orienta, enlaza y estandariza. La admisión ocurre en CryptPad; el análisis ocurre en Prudencia.ia.
2. **Regla del espejo.** Si el portal muestra un dato del caso (código, estado, vencimiento), es una referencia de solo lectura. La fuente oficial es la carpeta cifrada de CryptPad.
3. **Regla del minuto.** El portal no consume más de 3 de los 15 minutos. Los 2.0 pts de demostración viven en las herramientas reales.

---

## 2. Resumen ejecutivo

| | **A. Ruta Guiada** | **B. Centro de Mando por Rol** | **C. Expediente Vivo** |
|---|---|---|---|
| Metáfora | El proceso | El rol | El caso |
| Frase | "Un caso, tres etapas, siete pasos" | "Cada quien ve lo que le toca" | "El expediente es la interfaz" |
| Unidad de navegación | Etapa del flujo de valor | Perfil de usuario | Caso y documento |
| Actor mejor servido | ACT-01 | ACT-02 y ACT-03 | ACT-01 y ACT-02 |
| Pantallas | 6 | 6 | 8 |
| Esfuerzo estimado | 12–16 h | 20–26 h | 28–36 h |
| Riesgo principal | Parecer un tutorial | Parecer que almacena datos | Parecer un clon de CryptPad |
| Punto fuerte en rúbrica | Simplicidad y flujo de valor | Control de acceso y actores | Interoperabilidad y trazabilidad |
| Elegirla si… | Se prioriza claridad y bajo riesgo | Se quiere evidenciar el catálogo de actores | Ya existe prototipo o hay diseñador dedicado |

**Recomendación: A con interruptor de rol ("A-rol").** Explicación en la sección 6.

---

## 3. Propuesta A — Ruta Guiada

### Idea

El portal se comporta como el recorrido de un expediente. Al entrar, el paralegal elige o crea un caso y avanza por tres etapas que agrupan los siete procesos. Cada pantalla responde cuatro preguntas: qué toca hacer, con qué herramienta, con qué prompt y cómo se llama el archivo que debe salir.

El portal nunca muestra el árbol completo de funcionalidades: muestra **el siguiente paso**.

### Mapa de pantallas

| # | Pantalla | Contenido | Herramienta destino |
|---|---|---|---|
| 1 | Bienvenida | Elegir caso existente o crear uno; explicación de las 3 etapas | — |
| 2 | Caso activo | Cabecera con código, materia, responsable, etapa y días al vencimiento | — |
| 3 | Etapa 1 — Admisión y expediente | Formulario cifrado, código de caso, carpeta e índice maestro | CryptPad |
| 4 | Etapa 2 — Análisis jurídico IA | Ficha de entrevista, cronología, revisión de contrato, borrador DOCX | Prudencia.ia |
| 5 | Etapa 3 — Control y entrega | Tablero Kanban, calendario con alerta de 72 h, reporte de entrega | CryptPad |
| 6 | Cierre | Lista de verificación de 8 puntos y comprobante de entrega | CryptPad |

### Recorrido del caso

```
P5 Admisión → P6 Carpeta y carga → P1 Entrevista → P2 Cronología y resumen
→ P3 Contrato → P4 Borrador DOCX → P6 Incorporación → P7 Kanban, plazos y entrega
```

Cada paso se marca como hecho, pendiente o bloqueado. El bloqueo siempre explica por qué: "No puedes generar la cronología hasta que la carpeta tenga al menos un recaudo".

### Por qué funciona en la rúbrica

- **Simplicidad (usabilidad):** una sola ruta, sin menús laterales ni configuración visible.
- **Estructura (usabilidad):** la secuencia replica el flujo de valor del SRS, no una invención del equipo.
- **Flujo de valor (0.5):** la demo se cuenta sola: se avanza pantalla por pantalla y cada herramienta aparece en el momento en que aporta.
- **Arquitectura (1.0):** el diagrama de 3 capas se explica mientras se recorre la etapa correspondiente.

### Riesgos y mitigación

| Riesgo | Mitigación |
|---|---|
| Parecer un tutorial y no una suite | La cabecera del caso y los estados persistentes dan sensación de producto, no de curso |
| No evidencia el control por roles | Se resuelve con el interruptor de rol de la recomendación A-rol |
| Poca visibilidad del tablero y del calendario | La etapa 3 abre el Kanban y el calendario en primer plano, no escondidos en un enlace |
| Se percibe como software propio | Se declara en la primera diapositiva: "capa de orquestación, cero lógica de negocio" |

### Esfuerzo

12–16 horas-persona: 6 pantallas, 1 hoja de estilos, 1 archivo de configuración de enlaces y 4 tarjetas de prompt.

---

## 4. Propuesta B — Centro de Mando por Rol

### Idea

El portal pregunta primero quién eres y muestra un espacio de trabajo distinto para cada actor del SRS. El Asistente Legal ve la cola de casos y los siete procesos; el Abogado Supervisor ve la bandeja de revisión y las alertas críticas; el Cliente ve el estado de su admisión y su comprobante.

La misma información, tres lecturas. El caso activo es el hilo que conecta las tres.

### Mapa de pantallas

| # | Pantalla | Contenido | Herramienta destino |
|---|---|---|---|
| 1 | Selector de rol | Tres tarjetas: Asistente Legal, Abogado Supervisor, Cliente | — |
| 2 | Inicio ACT-01 | Cola de casos, alertas de 72 h, tarjetas de los 7 procesos | CryptPad y Prudencia.ia |
| 3 | Inicio ACT-02 | Bandeja de revisión, borradores por aprobar, indicadores de carga | CryptPad y Prudencia.ia |
| 4 | Inicio ACT-03 | Estado de la admisión, documentos solicitados, comprobante | CryptPad |
| 5 | Ficha de caso | Datos, permisos visibles por rol, historial de estados | — |
| 6 | Panel de entrega | Checklist, paquete consolidado, aprobación del supervisor | CryptPad |

### Recorrido del caso

El recorrido no es lineal: cada rol entra por su propia puerta. El paralegal avanza el caso; el abogado lo revisa y aprueba; el cliente solo ve su comprobante. La demo alterna entre los tres perfiles para mostrar el mismo caso desde tres ángulos.

### Por qué funciona en la rúbrica

- **Actores (SRS §8.1):** es la propuesta que mejor evidencia el catálogo ACT-01/02/03.
- **Control de acceso (RNF-ControlAccesoRol):** los permisos se ven en pantalla, no se explican.
- **Identidad (0.25):** se percibe como una suite corporativa completa.
- **Usabilidad (0.25):** cada perfil ve solo lo suyo, lo que reduce carga cognitiva.

### Riesgos y mitigación

| Riesgo | Mitigación |
|---|---|
| Parecer que el portal almacena datos y rompe el cifrado extremo a extremo | Etiqueta permanente "vista demostrativa, sin datos persistidos" y pie de página con la arquitectura |
| El selector de rol se siente falso | Se presenta como "vista previa por perfil", no como autenticación |
| Más pantallas para 3 días | Se reutiliza un único componente de tarjeta y una sola ficha de caso |
| La demo se dispersa y pierde el hilo | Se fija un caso y se recorre en el orden P5 → P1 → P2 → P3 → P4 → P6 → P7 |

### Esfuerzo

20–26 horas-persona: 3 inicios distintos, ficha compartida, selector y estados de aprobación.

---

## 5. Propuesta C — Expediente Vivo

### Idea

La unidad no es el proceso ni el rol: es el expediente. El portal abre un "pasaporte del caso" con cabecera fija (código, cliente, materia, etapa, vencimiento) y cinco pestañas que reflejan lo que el expediente contiene: resumen, documentos, cronología, análisis y entrega.

Los siete procesos no se navegan: se sugieren como "siguiente acción" según el estado del expediente.

### Mapa de pantallas

| # | Pantalla | Contenido | Herramienta destino |
|---|---|---|---|
| 1 | Bandeja de casos | Tabla filtrable por materia, etapa, responsable y vencimiento | — |
| 2 | Pasaporte del caso | Cabecera persistente + 5 pestañas | — |
| 3 | Resumen | Ficha de admisión, partes, estado documental | CryptPad |
| 4 | Documentos | Índice maestro espejo, con enlace profundo a cada carpeta | CryptPad |
| 5 | Cronología | Línea de tiempo con cita a documento y página | Prudencia.ia |
| 6 | Análisis IA | Ficha de entrevista, hallazgos de contrato, borrador vigente | Prudencia.ia |
| 7 | Entrega | Checklist, reporte de verificación, aprobación | CryptPad y Prudencia.ia |
| 8 | Registro de transferencias | Bitácora de archivos que salieron y volvieron, con versión y fecha | — |

### Recorrido del caso

El caso se mueve, no el usuario. El portal muestra qué documento salió hacia la IA, qué volvió, qué versión es la vigente y qué falta para entregar. Es la propuesta que mejor explica la interoperabilidad PDF/DOCX porque la convierte en el tema central de la interfaz.

### Por qué funciona en la rúbrica

- **Interoperabilidad (RF-InteroperabilidadDoc):** el registro de transferencias es evidencia visual del intercambio estandarizado.
- **Trazabilidad (RNF-TrazabilidadCitas):** la cronología y el resumen muestran la cita al documento fuente.
- **Flujo de valor (0.5):** el recorrido del documento es el recorrido del valor.
- **Arquitectura (1.0):** las tres capas se ven en cada transferencia.

### Riesgos y mitigación

| Riesgo | Mitigación |
|---|---|
| Duplicar el repositorio de CryptPad y violar la regla del clon | Los documentos se muestran como **índice de referencia con enlaces**, nunca como archivos alojados |
| La bitácora de transferencias parece una base de datos | Se alimenta a mano durante la demo y se declara como registro de sesión |
| 8 pantallas y 3 días | Se recortan las pestañas 3 y 6 si el tiempo aprieta |
| Demasiados clics en 15 minutos | Se preparan accesos directos a cada pestaña y un caso ya cargado |

### Esfuerzo

28–36 horas-persona: 8 pantallas, componente de pestañas, bitácora y línea de tiempo.

---

## 6. Comparación y decisión

### Matriz de decisión

| Criterio | A | B | C |
|---|---|---|---|
| Claridad para el jurado en 15 min | Alta | Media | Media |
| Evidencia del catálogo de actores | Baja | Alta | Media |
| Evidencia de control de acceso | Baja | Alta | Media |
| Evidencia de interoperabilidad | Media | Media | Alta |
| Riesgo de parecer un clon | Bajo | Medio | Alto |
| Riesgo de parecer software propio | Bajo | Medio | Medio |
| Riesgo de no terminar a tiempo | Bajo | Medio | Alto |
| Demostración del flujo de valor | Alta | Media | Alta |

### Cómo decidir en 10 minutos

1. ¿Cuántas horas reales tienen entre hoy y el 16? Menos de 18 → **A**. Entre 18 y 26 → **A-rol o B**. Más de 26 y con diseñador → **C**.
2. ¿El profesor ya vio el catálogo de actores y espera verlo en pantalla? Sí → **B** o **A-rol**.
3. ¿La prioridad es que el jurado entienda el flujo sin perderse? Sí → **A**.

### Recomendación: A-rol

**A con interruptor de rol** toma el 85 % de A y el 15 % de B. Se construye sobre las mismas 6 pantallas y agrega tres cosas:

1. Un selector de rol en la bienvenida que cambia el saludo y el alcance declarado.
2. En cada tarjeta de proceso, una marca de "puedes hacerlo tú" o "requiere aprobación del supervisor".
3. Una tarjeta final de aprobación para ACT-02 en la pantalla de cierre.

Con eso se cubre el catálogo de actores sin construir tres tableros distintos, se mantiene el riesgo bajo y se conserva la claridad del recorrido. **No** se agregan dashboards por rol, ni login, ni persistencia: eso es exactamente lo que convierte la propuesta en un clon o en software propio.

---

## 7. Especificación técnica común de la Capa 1

### Stack y estructura

```
portal/
├── index.html          # una sola página con rutas por hash
├── styles.css          # tokens de color, tipografía y componentes
├── app.js              # navegación, generador de códigos, copiar prompts
├── config.js           # URLs de CryptPad y Prudencia.ia (editable)
└── assets/             # logo, iconos, capturas de contingencia
```

- Sin frameworks, sin build, sin dependencias externas obligatorias. Fuentes del sistema si el aula no tiene internet.
- Despliegue en GitHub Pages, Netlify o Vercel. También debe abrir con doble clic desde una carpeta local.
- `localStorage` solo para preferencias de interfaz (rol elegido, etapa). Nunca para datos de casos.

### Configuración de enlaces

```js
// config.js
export const ENLACES = {
  admision:      "https://cryptpad.fr/form/#/2/form/view/…",
  carpetaCaso:   "https://cryptpad.fr/drive/#/…",
  kanban:        "https://cryptpad.fr/kanban/#/…",
  calendario:    "https://cryptpad.fr/calendar/#/…",
  prudencia:     "https://app.prudencia.ia/…"
};
```

Todos los enlaces se abren en pestaña nueva con `rel="noopener noreferrer"`. Si un enlace no está configurado, el botón se muestra deshabilitado con el texto "Pendiente de configuración", nunca con un error.

### Generador de códigos y nombres

- Código de caso: `MAX-AAAA-NNNN` → `MAX-2026-0147`.
- Nombre de archivo: `MAX-2026-0147_P2_Cronologia_v01_2026-12-15.docx`.
- Regla: mayúsculas, sin tildes ni ñ, separador guion bajo, fecha ISO.
- Los campos materia, proceso, tipo de documento y responsable son listas desplegables. El usuario no escribe el nombre: lo confirma.

### Tarjetas de prompt para Prudencia.ia

| Proceso | Prompt (resumen) | Qué exigir en la salida | Qué verificar antes de usar |
|---|---|---|---|
| P1 Entrevista | "Actúa como analista jurídico. De la transcripción adjunta extrae partes, hechos, fechas y vacíos probatorios." | Tabla con cita de página y columna "no consta" | Que no invente hechos ni fechas |
| P2 Cronología | "Construye una cronología ascendente con fecha, hecho, documento y página. Máximo 20 hitos." | Citas verificables y contradicciones marcadas | Que cada cita exista en el documento |
| P3 Contrato | "Revisa el contrato contra esta lista de 12 cláusulas y devuelve hallazgos con severidad y página." | Severidad, cláusula, página, recomendación | Que las omisiones sean reales |
| P4 Borrador | "Redacta un borrador con esta plantilla usando solo la cronología validada. Marca [VERIFICAR] donde falte información." | DOCX editable con citas entre corchetes | Formato, citas y datos de las partes |

Cada tarjeta tiene un botón "Copiar" y una nota de una línea: *"La IA propone; el paralegal verifica; el abogado firma."*

### Postura de seguridad que se declara en la demo

- El portal no tiene formularios de captura ni carga de archivos.
- El portal no usa cookies de seguimiento ni analítica.
- El portal no conoce el contenido de los expedientes: solo su nombre y su ubicación.
- Los datos sensibles viven en CryptPad (cifrado extremo a extremo) y en Prudencia.ia (sin entrenamiento con datos del despacho).

---

## 8. Identidad y usabilidad (0.50 pts)

### 8.1 Identidad

| Elemento | Definición | Uso |
|---|---|---|
| Logotipo | "M" geométrica modular, trazo grueso, sin degradados | Cabecera y favicon |
| Naranja/ámbar | `#D97706` | Acentos, iconos, indicadores de acción. **No** para texto corrido sobre blanco |
| Naranja oscuro | `#B45309` | Texto de enlaces y etiquetas cuando se necesita contraste AA |
| Marrón oscuro | `#3E2723` | Texto principal y cabeceras |
| Crema/arena | `#FAF8F5` | Fondo general |
| Blanco | `#FFFFFF` | Tarjetas y superficies |
| Tipografía | Inter o Source Sans 3; 16 px base, 1.5 de interlineado | Títulos 600, cuerpo 400 |
| Iconografía | Línea, 24 px, trazo 1.75 | Una familia, sin mezclar estilos |
| Tono | Formal, claro, en español jurídico sin tecnicismos | "Abrir expediente", no "Ejecutar RF-GestionDocumental" |

**Contraste:** `#3E2723` sobre `#FAF8F5` supera 10:1. `#D97706` sobre blanco ronda 3:1, así que se reserva para elementos gráficos y texto grande; para texto normal se usa `#B45309` o el marrón.

### 8.2 Perfiles de usuario

| | ACT-01 Asistente Legal | ACT-02 Abogado Supervisor | ACT-03 Cliente |
|---|---|---|---|
| Edad y formación | 24–40, técnico superior o universitario | 35–60, abogado en ejercicio | 25–65, formación variable |
| Familiaridad TI | Alta en ofimática, media en herramientas colaborativas | Media; usa correo y PDF | Baja a media; usa móvil y mensajería |
| Dispositivo y lugar | Laptop Windows, oficina con internet variable | Laptop Windows o Mac, oficina y casa | Móvil, casa o trabajo |
| Carga de trabajo | 6–8 casos simultáneos | Revisa de noche y antes de audiencias | Un caso a la vez |
| Necesidad principal | Rapidez y nombres correctos | Resumen y aprobación en pocos clics | Claridad y comprobante |
| Respuesta de diseño | Stepper, atajos, generador de nombres | Bandeja de revisión y alertas | Lenguaje simple y comprobante descargable |

### 8.3 Los 5 principios, con evidencia en pantalla

| Principio | Cómo se ve | Dónde se demuestra |
|---|---|---|
| Simplicidad | Una ruta de 3 etapas; una acción principal por pantalla | Pantalla de bienvenida y etapa 1 |
| Estructura | La secuencia sigue P5 → P6 → P1 → P2 → P3 → P4 → P6 → P7 | Recorrido completo |
| Consistencia | Misma tarjeta, mismo badge de herramienta, mismo botón | Etapas 1, 2 y 3 |
| Tolerancia | Códigos y nombres generados; listas desplegables; bloqueos explicados | Generador de nombres |
| Accesibilidad | Contraste AA, foco visible, navegación por teclado, 44 px de área táctil | Prueba con teclado y lector |

### 8.4 Prueba de usabilidad en 2 horas

1. Reclutar 3 personas que representen a los tres actores (pueden ser compañeros de otra carrera).
2. Darles 3 tareas: crear un caso, encontrar el prompt de cronología, ubicar el vencimiento de 72 h.
3. Medir: éxito sí/no, tiempo, errores, y una pregunta de satisfacción de 1 a 5.
4. Registrar hallazgos y corregir al menos los dos más graves antes del 17.

Con eso la diapositiva de usabilidad no dice "aplicamos los principios": muestra **tres usuarios, tres tareas y tres resultados**.

### 8.5 Accesibilidad mínima verificable

- Contraste AA en todo texto.
- Foco visible en todos los controles.
- Navegación completa con Tab y Enter.
- `aria-label` en iconos y botones.
- `lang="es-VE"` en el documento.
- Sin animaciones que impidan leer; respetar `prefers-reduced-motion`.
- Mensajes de estado con `aria-live="polite"`.

---

## 9. Trazabilidad rúbrica → evidencia

| Punto | Qué lo sustenta | Dónde se ve el 17 |
|---|---|---|
| 1.0 Arquitectura y flujo de valor | Diagrama de 3 capas, tabla de intercambio PDF/DOCX, enlaces reales entre herramientas | Minutos 0:00–1:15 y cierre |
| 0.25 Identidad | Logo, paleta, tipografía, componentes y tono | Minutos 1:15–2:30 |
| 0.25 Usabilidad | 3 perfiles, 5 principios aplicados, prueba con 3 usuarios | Minutos 1:15–2:30 y diapositiva de evidencia |
| 2.0 Demostración con las herramientas | CryptPad para P5–P7 y Prudencia.ia para P1–P4, en vivo, con caso ficticio | Minutos 2:30–11:30 |
| 0.5 Flujo de valor | Caso único de punta a punta, salida DOCX y retorno al repositorio | Minutos 11:30–13:30 |

---

## 10. Riesgos, contingencias y preguntas del jurado

### Contingencias

| Falla | Plan B |
|---|---|
| No hay internet en el aula | Video grabado de la demo + portal local + capturas en `assets/` |
| Prudencia.ia no responde o pide pago | DOCX y capturas ya generados; se explica el resultado y se muestra el archivo |
| CryptPad lento | Pestañas abiertas de antemano; nunca escribir URLs en escena |
| Se cae el proyector | PDF de diapositivas en el correo y en un pendrive |
| Se pasa el tiempo | Recortar P3 (contrato) y cerrar con la entrega |

### Preguntas probables

1. **¿No contradice el SRS construir un portal?** No: el SRS prohíbe desarrollar el SI desde cero. El portal no ejecuta procesos, no almacena datos y no sustituye a ninguna herramienta; es una capa de acceso e identidad.
2. **¿No es un clon de CryptPad?** No. No tiene formularios, ni carpetas, ni tablero, ni calendario propios. Solo enlaces y referencias de lectura.
3. **¿Dónde están los datos del cliente?** En la carpeta cifrada de CryptPad y en el espacio privado de Prudencia.ia. El portal no los recibe.
4. **¿Cómo se garantiza el cifrado extremo a extremo si hay un portal?** Porque el portal no participa en la cadena de datos: abre la herramienta real en el navegador del usuario.
5. **¿Qué pasa si la IA se equivoca?** El flujo incluye verificación obligatoria de citas y aprobación del abogado; la IA propone, no decide.
6. **¿Cómo demuestran usabilidad?** Con tres perfiles, tres tareas, métricas de éxito y tiempo, y dos correcciones aplicadas.
7. **¿Cuál es el flujo de valor exacto?** P5 → P6 → P1 → P2 → P3 → P4 → P6 → P7, con intercambio DOCX/PDF y retorno al repositorio oficial.
8. **¿Qué falta para producción?** Autenticación federada, convenio con los proveedores, piloto con usuarios reales y plan de continuidad.

---

## 11. Plan de producción 14–17 de diciembre

| Día | Objetivo | Entregable |
|---|---|---|
| Lun 14 | Decidir propuesta, congelar alcance, crear repositorio, definir logo y caso ficticio | Estructura del portal y caso `MAX-2026-0147` |
| Mar 15 | Construir las 6 pantallas, prompts y enlaces; configurar CryptPad y cargar el caso en Prudencia.ia | Primera corrida de punta a punta |
| Mié 16 | Ensayo cronometrado ×2, prueba con 3 usuarios, corregir, grabar video de respaldo | Guion cerrado y video |
| Jue 17 | Ensayo técnico en el aula, verificar credenciales e internet | Demo de 15:00 |

---

## Anexo A — Caso ficticio único

**MAX-2026-0147 — Incumplimiento de contrato de arrendamiento comercial**

- Partes: Inversiones Los Robles C.A. (arrendador) y Panadería El Trigal C.A. (arrendatario).
- Contrato del 15/03/2025, canon mensual de USD 1.200, vigencia de 24 meses.
- Documentos: contrato PDF de 12 páginas, transcripción de entrevista, comprobantes de pago, capturas de mensajería.
- Defectos sembrados: falta la cláusula de resolución anticipada; la fecha de vigencia del anexo no coincide con la del contrato.
- Audiencia: 19/12/2026. La alerta de 72 horas se activa el 16/12 y **aparece vencida durante la demo del 17**, lo que permite mostrar el calendario en rojo sin inventar nada.

## Anexo B — Nomenclatura

| Elemento | Formato | Ejemplo |
|---|---|---|
| Código de caso | `MAX-AAAA-NNNN` | `MAX-2026-0147` |
| Archivo | `CÓDIGO_PROCESO_TIPO_vNN_AAAA-MM-DD.ext` | `MAX-2026-0147_P2_Cronologia_v01_2026-12-15.docx` |
| Carpeta | `CÓDIGO - Apellido, Nombre` | `MAX-2026-0147 - Trigal, Panadería` |

## Anexo C — Checklist de entrega P7

1. Código de caso asignado y visible en todos los documentos.
2. Ficha de admisión completa y firmada.
3. Carpeta con índice maestro actualizado.
4. Entrevista analizada con vacíos probatorios marcados.
5. Cronología con cita a documento y página.
6. Contrato revisado con hallazgos clasificados.
7. Borrador DOCX en la carpeta de borradores, con versión.
8. Reporte de verificación generado y estado del Kanban en "Listo para revisión".
