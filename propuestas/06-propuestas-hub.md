# Propuestas para el Hub Orquestador — 5 conceptos, ventajas, desventajas y decisión

**Max Software · Suite Integrada — Espacio del Paralegal**
Defensa y Diseño Final · 17 de diciembre de 2026 · NRC 16354

> **Qué es este documento.** `03` decide la arquitectura (Variante C) y `04` especifica la construcción. Este documento responde una pregunta anterior: **¿qué clase de hub conviene construir?** Cinco conceptos, cada uno con lo que gana y lo que arriesga, y una recomendación final con plan de construcción por horas.
>
> **Fuente de requisitos:** `prompt.pdf` (4 páginas), §8.1 del SRS, rúbrica de la defensa y `ResumenDiseñoInterfaces.pdf`.

---

## 1. Lo que el hub está obligado a hacer

Antes de comparar conceptos hay que fijar la vara. El PDF no pide “una página bonita”: pide cuatro funciones concretas y cinco principios verificables.

### 1.1 Las cuatro funciones obligatorias

| # | Función | Texto del PDF | Qué significa para el diseño |
|---|---|---|---|
| F1 | **Acceso por perfil** | “centraliza el acceso por perfil de usuario (ACT-01, ACT-02, ACT-03)” | Una pantalla de entrada con tres puertas distintas, no tres pestañas iguales |
| F2 | **Guía de los 7 procesos** | “guía los 7 procesos de negocio (P1–P7)” | Los 7 procesos visibles, agrupados y con orden; no una lista plana |
| F3 | **Nomenclatura estandarizada** | “estandariza la nomenclatura de expedientes/archivos” | Un generador que produzca `EXP-2026-001` y el nombre del archivo |
| F4 | **Prompts en un clic** | “provee los prompts validados para copiar y ejecutar en un clic” | Cuatro tarjetas con botón de copiar, no un PDF adjunto |

### 1.2 Los cinco principios, tal como el PDF los aterriza

| Principio | Cómo lo define el PDF | Dónde se ve en pantalla |
|---|---|---|
| Simplicidad | “flujo lineal organizado en 3 etapas” | Un solo camino: Admisión → Análisis → Control |
| Estructura | “correspondencia exacta con los 7 diagramas de actividades” | Cada tarjeta = un proceso Pn, ni uno más ni uno menos |
| Consistencia | “tarjetas uniformes con icono, estado, badge de herramienta y acción” | Plantilla de tarjeta única en los 3 módulos |
| Tolerancia a errores | “generador automático con listas desplegables para evitar errores de tipeo” | Listas cerradas + validación en vivo del código |
| Accesibilidad | “alto contraste, jerarquía clara, etiquetas descriptivas, responsive ISO 9241” | Teclado, foco, contraste AA, 1280/1024/768/360 px |

### 1.3 Las tres reglas que ningún concepto puede romper

1. **Regla del dato:** el hub no recibe, no transmite y no guarda contenido de expedientes. Si muestra un código o un estado, es referencia de solo lectura.
2. **Regla del minuto:** el hub no consume más de 1:15 de los 15:00. Los 2.0 puntos de demostración se ganan en CryptPad y Prudencia.ia.
3. **Regla del registro:** el hub genera el *string* del código; el código se vuelve oficial cuando se registra en el formulario de admisión de CryptPad.

---

## 2. Los cinco conceptos, en una tabla

| | **H1. Ruta Guiada** | **H2. Consola de Caso** | **H3. Mapa de Procesos** | **H4. Puerta por Perfil** | **H5. Lanzador Mínimo** |
|---|---|---|---|---|---|
| Metáfora | El trámite | El expediente | El organigrama del trabajo | El mostrador de atención | La barra de accesos |
| Frase | “Siguiente paso” | “Tu caso, de un vistazo” | “Los 7 procesos, en su sitio” | “Cada quien entra por su puerta” | “Todo a un clic” |
| Pantalla de entrada | Caso activo | Tablero del caso | Mapa P1–P7 | Selector de perfil | Menú de 6 botones |
| Unidad de navegación | Etapa | Caso | Proceso | Perfil | Herramienta |
| Pantallas | 6 | 6 | 5 | 6 | 2 |
| Esfuerzo | 12–16 h | 16–20 h | 14–18 h | 20–26 h | 5–8 h |
| Riesgo mayor | Parecer un tutorial | Parecer que almacena datos | Parecer un diagrama, no una app | Triplicar el trabajo | No demostrar usabilidad |
| Punto fuerte | Claridad y flujo | Identidad y sensación de producto | Estructura y trazabilidad | Cobertura literal de ACT-01/02/03 | Cero riesgo técnico |

---

## 3. H1 — Ruta Guiada (el trámite)

### Idea

El hub se comporta como el recorrido de un expediente. El paralegal elige o crea un caso y avanza por tres etapas que agrupan los siete procesos. Cada pantalla responde cuatro preguntas: **qué toca, con qué herramienta, con qué prompt y cómo se llama el archivo que debe salir**. Nunca muestra el árbol completo de funcionalidades: muestra el siguiente paso.

```
┌──────────────────────────────────────────────┐
│ Max Software · EXP-2026-001   [Paralegal ▾]  │
├──────────────────────────────────────────────┤
│  ① Admisión ──── ② Análisis ──── ③ Control   │
│      ✓               ●               ○       │
├──────────────────────────────────────────────┤
│  AHORA: Revisar el contrato (P3)             │
│  Herramienta: Prudencia.ia                   │
│  Archivo que debe salir:                     │
│    EXP-2026-001_P3_Hallazgos_v1.docx         │
│                                              │
│  [ Copiar prompt ]  [ Abrir Prudencia.ia ]   │
│                                              │
│  Después: borrador del escrito (P4)          │
└──────────────────────────────────────────────┘
```

### Ventajas

- **Simplicidad máxima**, que es literalmente lo que el PDF define como primer principio.
- **Flujo de valor evidente:** la demo se cuenta sola; el jurado ve el caso avanzar.
- **Bajo costo y bajo riesgo:** 6 pantallas, una hoja de estilos, sin estados complejos.
- **Defendible:** nadie puede acusar al hub de almacenar datos porque no muestra ningún dato del caso salvo el código que el usuario teclea.
- **Encaja con el guion:** el presentador dice “el portal ya nos dijo qué hacer” y cambia a la herramienta real. Transición natural.

### Desventajas

- **Riesgo de parecer un tutorial** o un asistente de cursos, no una suite corporativa.
- **La identidad se luca poco:** una sola tarjeta grande por pantalla no muestra sistema de diseño.
- **Los 7 procesos no se ven juntos**, y el PDF pide “guía los 7 procesos”. Un jurado estricto puede preguntar “¿dónde están los otros cinco?”.
- **El perfil queda reducido a una etiqueta** en la cabecera; no se evidencia el control de acceso.
- **Poca superficie para el Kanban y el calendario**, que son entregables visibles del P7.

### Veredicto

Es el **esqueleto correcto** y el que mejor protege los 0.50 de usabilidad, pero por sí solo no vende “suite integrada” ni muestra el catálogo de actores.

---

## 4. H2 — Consola de Caso (el expediente)

### Idea

El caso es la interfaz. Al entrar, el paralegal ve una consola con la cabecera del expediente (código, materia, responsable, etapa, vencimiento), una cinta de trazabilidad P5→P7 y tres bloques de tarjetas: Admisión, Análisis y Control. Desde ahí salta a la herramienta real.

```
┌───────────────────────────────────────────────────────────┐
│ Max Software    Suite Integrada      [Paralegal ▾]        │
├───────────────────────────────────────────────────────────┤
│ EXP-2026-001 · Mercantil · ACT-01 · Etapa 2/3 · 3 días    │
│ María Elena Gómez vs Logística del Sur C.A.               │
├───────────────────────────────────────────────────────────┤
│ P5 ●─── P6 ●─── P1 ●─── P2 ●─── P3 ◉─── P4 ○─── P6 ○─── P7 ○│
├───────────────────────────────────────────────────────────┤
│ ADMISIÓN Y EXPEDIENTE            CryptPad                 │
│ ┌────────────┐ ┌────────────┐ ┌────────────┐              │
│ │Formulario  │ │Carpeta     │ │Índice      │              │
│ │✓ Hecho     │ │✓ Hecho     │ │● Pendiente │              │
│ │[Abrir]     │ │[Abrir]     │ │[Abrir]     │              │
│ └────────────┘ └────────────┘ └────────────┘              │
│ ANÁLISIS JURÍDICO                 Prudencia.ia           │
│ ┌────────────┐ ┌────────────┐ ┌────────────┐ ┌──────────┐ │
│ │Entrevista  │ │Cronología  │ │Contrato    │ │Borrador  │ │
│ │✓ Hecho     │ │✓ Hecho     │ │◉ En curso  │ │○ Después │ │
│ └────────────┘ └────────────┘ └────────────┘ └──────────┘ │
│ CONTROL Y ENTREGA                 CryptPad + Prudencia.ia │
│ ┌────────────┐ ┌────────────┐ ┌────────────┐ ┌──────────┐ │
│ │Kanban      │ │Calendario  │ │Reporte     │ │Checklist │ │
│ └────────────┘ └────────────┘ └────────────┘ └──────────┘ │
└───────────────────────────────────────────────────────────┘
```

### Ventajas

- **Muestra los 7 procesos juntos** y cumple F2 sin discusión.
- **Comunica “suite”**: cabecera, cinta, badges y estados producen sensación de producto terminado, que es exactamente lo que compra el 0.25 de identidad.
- **Espacio natural para el sistema de diseño:** tarjetas uniformes, badge de herramienta, píldoras de estado. Consistencia demostrable en una sola pantalla.
- **El jurado ve el estado del caso** y entiende el flujo de valor sin que se lo expliquen.
- **Es la pantalla que mejor resiste una captura de pantalla** en la memoria escrita.

### Desventajas

- **Parece que almacena datos.** Una cabecera con nombre de las partes invita a la pregunta “¿dónde está guardado esto?”. Se neutraliza con el aviso “vista demostrativa, sin persistencia” y con la regla de que todo se teclea en la sesión.
- **Más esfuerzo:** estados, badges, cinta, tres bloques con tarjetas distintas. 16–20 h si se hace con cuidado.
- **Riesgo de invitar al clic:** siete tarjetas activas tentan al presentador a explorar y se come minutos.
- **Si el estado no se actualiza,** el tablero miente. Hay que decidir: o el estado es solo de sesión, o se sincroniza a mano en la demo.

### Veredicto

Es el concepto que **mejor vende la identidad y la estructura**, y el único que hace visible el catálogo completo de procesos. Su costo es tiempo y disciplina narrativa.

---

## 5. H3 — Mapa de Procesos (el organigrama del trabajo)

### Idea

El hub es un mapa: tres columnas (Admisión, Análisis, Control) y siete tarjetas, cada una con su número de proceso, su herramienta, su entregable y su estado. La navegación es por proceso, no por etapa ni por caso. Sirve para explicar el sistema antes de usarlo.

### Ventajas

- **Correspondencia exacta con los 7 diagramas UML**, que es el principio de estructura en su forma más literal.
- **Excelente para la diapositiva de arquitectura:** una imagen que explica el flujo completo.
- **Barato:** 5 pantallas, poca interacción, fácil de hacer accesible.
- **Honesto:** no hay nada que parezca un dato de expediente.

### Desventajas

- **No guía:** muestra el mapa, no el siguiente paso. El paralegal sigue teniendo que decidir.
- **Parece material de exposición, no herramienta.** El jurado puede leerlo como “una diapositiva navegable”.
- **El generador de nomenclatura y la checklist quedan como apéndices**, no integrados.
- **No aprovecha la pantalla de perfil** que el PDF exige como primera vista.

### Veredicto

Es un **excelente modo de vista** (una pestaña “Mapa del proceso”) y un **mal concepto principal**. Conservarlo como pantalla secundaria, no como hub.

---

## 6. H4 — Puerta por Perfil (el mostrador)

### Idea

El hub pregunta primero quién eres y muestra un espacio de trabajo distinto para cada actor. El paralegal ve la cola de casos y los siete procesos; el abogado ve la bandeja de revisión y las alertas; el cliente ve el estado de su admisión y su comprobante.

### Ventajas

- **Cobertura literal de F1** y del RNF-ControlAccesoRol: es la propuesta que mejor evidencia ACT-01/02/03.
- **El cliente tiene una experiencia propia**, que es un argumento fuerte de usabilidad y de empatía con el usuario final.
- **El abogado ve solo lo suyo:** conecta con la carpeta `04_Borradores_Escritos` y el Kanban, tal como pide el PDF.
- **Da pie a la demostración de permisos** sin entrar a CryptPad.

### Desventajas

- **Tres vistas = tres veces el trabajo.** Con 3 días y otras materias, es el camino más caro (20–26 h).
- **Fragmenta el flujo:** el jurado ve tres productos en vez de uno; el flujo de valor (0.50) pierde continuidad.
- **“Cola de casos” implica datos de varios casos**, justo lo que no se debe almacenar. Habría que fingirla, y fingir datos es un riesgo argumentativo.
- **El cambio de rol puede parecer un login**, que es exactamente lo que el hub no debe ser.

### Veredicto

**La pantalla de selección de perfil sí es obligatoria** (la pide el PDF), pero **convertirla en el concepto completo** es desproporcionado. Se toma la entrada y se descarta el resto.

---

## 7. H5 — Lanzador Mínimo (la barra de accesos)

### Idea

Seis botones grandes, el generador de nombres y las cuatro tarjetas de prompt. Nada más. Es la intranet mínima: abre CryptPad, abre Prudencia.ia, copia el prompt.

### Ventajas

- **Se construye en una tarde** y casi no puede fallar el día de la defensa.
- **Cero riesgo argumentativo:** no hay nada que pueda confundirse con un clon.
- **Accesibilidad trivial** de cumplir: pocos controles, foco claro, contraste alto.

### Desventajas

- **No guía los 7 procesos** (F2 incumplido): no hay orden, no hay estado, no hay etapa.
- **No hay evidencia de usabilidad más allá del generador**, y el 0.25 de usabilidad se apoya en “3 perfiles, 5 principios, 3 tareas”. Un menú no permite contar esa historia.
- **No hay identidad demostrable:** seis botones no son un sistema de diseño.
- **Deja el 0.25 de identidad y buena parte del 0.25 de usabilidad sobre la mesa.**

### Veredicto

Es el **plan de contingencia**, no la propuesta. Útil como respaldo si el martes a las 20:00 el hub no compila.

---

## 8. Matriz de decisión

Escala 1–5. Los pesos reflejan la rúbrica: identidad y usabilidad suman 0.50, el flujo 0.50, y la demo 2.00 depende de las herramientas, no del hub; por eso el hub se juzga sobre todo por **no estorbar** y por **hacer visible lo invisible**.

| Criterio | Peso | H1 | H2 | H3 | H4 | H5 |
|---|---|---|---|---|---|---|
| Cobertura de las 4 funciones del PDF | 25 % | 4 | **5** | 4 | 5 | 3 |
| Identidad y usabilidad demostrables (0.50) | 20 % | 4 | **5** | 4 | 4 | 3 |
| Flujo de valor visible (0.50) | 15 % | **5** | 4 | 4 | 3 | 2 |
| Defendibilidad (“no es clon / no guarda datos”) | 20 % | **5** | 4 | 5 | 4 | 5 |
| Esfuerzo en 3 días | 10 % | **5** | 4 | 4 | 3 | 5 |
| Riesgo en la demo en vivo | 10 % | **5** | 4 | 4 | 3 | 5 |
| **Total ponderado** | 100 % | **4.55** | **4.45** | 4.20 | 3.90 | 3.65 |

**Lectura de la matriz:**

- **H1 gana por poco y gana por riesgo**, no por ambición.
- **H2 es el mejor producto** y pierde solo por costo y por la sospecha de almacenamiento.
- **H3 y H4 son ingredientes**, no platos: el mapa del proceso y la puerta por perfil funcionan dentro de otra estructura.
- **H5 no compite**: es el seguro.

---

## 9. Recomendación: **H1 con la piel de H2 y la puerta de H4**

### 9.1 La composición

No se elige un concepto: se elige un **esqueleto** y se le añaden dos capas que ya están pagadas por otros requisitos.

| Capa | Viene de | Qué aporta | Costo |
|---|---|---|---|
| **Esqueleto: ruta de 3 etapas** | H1 | Guía, simplicidad, flujo de valor, bajo riesgo | 8 h |
| **Piel: consola y cinta de trazabilidad** | H2 | Identidad, los 7 procesos visibles, sensación de suite | 5 h |
| **Puerta: selección de perfil** | H4 | F1 y RNF-ControlAccesoRol, sin triplicar vistas | 3 h |
| **Apéndice: mapa P1–P7** | H3 | Estructura explícita, útil en la diapositiva de arquitectura | 2 h |

Total: **18 h**, repartibles en los tres días. Si el martes falta tiempo, **se congela en H1 y se pierde solo la piel**, no la funcionalidad.

### 9.2 Por qué esta combinación es la correcta para este caso

1. **El PDF pide literalmente las tres cosas:** perfil primero, tres etapas lineales, siete procesos. El híbrido las cubre sin inventar.
2. **El caso piloto tiene un “estado” narrativo claro:** P5 hecho, P6 hecho, P1–P2 hechos, P3 en curso con dos hallazgos (cláusula de jurisdicción omitida y discrepancia de vigencia), P4 pendiente. Eso se cuenta mejor en una consola que en un wizard.
3. **La objeción del jurado se responde con la interfaz:** cabecera de solo lectura, aviso de no persistencia, enlaces que abren la herramienta real en pestaña nueva. La consola *demuestra* la frontera de datos.
4. **El guion cabe:** el hub aparece cuatro veces y suma 1:15 (perfil 0:15, identidad 0:30, usabilidad 0:30). La consola permite que esos 1:15 sean densos.
5. **La identidad viaja:** la misma tarjeta, el mismo badge y la misma píldora de estado se reutilizan en el formulario de CryptPad y en la plantilla DOCX. Eso es el 0.25 de identidad contado de verdad.

### 9.3 Reglas de conducta del híbrido

- **Un solo botón primario por pantalla.** El resto son secundarios.
- **El estado es de sesión.** Al recargar, todo vuelve a “pendiente”. Se dice en voz alta en la demo: es una decisión, no un olvido.
- **Ninguna tarjeta es clickeable completa.** Botón explícito: “Abrir en CryptPad” / “Copiar prompt”.
- **La consola muestra estado, no contenido.** Nunca nombres de documentos, montos ni fechas del expediente; solo el código que el usuario teclea y los estados que él mismo marcó.
- **Máximo 1:15 de hub.** Si una pantalla no aporta a la rúbrica, no se muestra.

---

## 10. Ideas propias que valen la pena (y su costo)

Estas no son conceptos completos: son piezas que se añaden al híbrido si el tiempo alcanza. Están ordenadas por relación valor/costo.

| # | Idea | Qué resuelve | Costo | Prioridad |
|---|---|---|---|---|
| 1 | **Cinta de trazabilidad P5→P7** con ocho puntos y estado por color + icono | Hace visible el flujo de valor (0.50) en una sola franja | 2 h | Alta |
| 2 | **Generador de nomenclatura con validación en vivo** (`EXP-AAAA-NNN`, regex, mensaje de error, botón copiar) | Tolerancia a errores, el principio que el PDF nombra explícitamente | 2 h | Alta |
| 3 | **Checklist que bloquea “Listo para abogado”** hasta marcar las 3 casillas + vista de impresión | Objetivo específico 4 y cierre del P7 | 2 h | Alta |
| 4 | **Biblioteca de prompts con “copiar” y “qué verificar”** | F4 y el control de calidad de la IA | 2 h | Alta |
| 5 | **Ficha de caso en 5 datos** (código, materia, responsable, etapa, vencimiento) | Regla del espejo: muestra referencia, no contenido | 1 h | Media |
| 6 | **Mapa visual de las 5 carpetas** (diagrama, no explorador) | Explica P6 sin clonar CryptPad | 1 h | Media |
| 7 | **Badge de herramienta en cada tarjeta** (“CryptPad” / “Prudencia.ia”) | Consistencia y honestidad sobre quién hace qué | 1 h | Media |
| 8 | **Pie persistente con “La IA propone; el paralegal verifica; el abogado firma.”** | Cierra la objeción de responsabilidad profesional | 15 min | Alta |
| 9 | **Aviso “Modo demostración · sin datos persistidos”** en la cabecera | Neutraliza la sospecha de almacenamiento | 15 min | Alta |
| 10 | **Pestaña “Mapa del proceso”** con las 7 tarjetas en 3 columnas | Estructura explícita; sirve de diapositiva viva | 2 h | Baja |
| 11 | **“Siguiente paso sugerido”** calculado a partir de los estados marcados | Convierte la consola en guía sin wizard | 3 h | Baja |
| 12 | **Modo presentación** (oculta menús, agranda tipografía) | Útil en proyector; riesgo de parecer PowerPoint | 1 h | Baja |

**Descartadas a propósito:**

- **Cola de casos / tabla de expedientes:** implica datos que no se pueden almacenar y obliga a inventar registros.
- **Buscador:** sin datos no hay nada que buscar; sería decorado.
- **Visor de documentos:** es exactamente el clon que la rúbrica prohíbe.
- **Indicadores y métricas:** el SRS no las define; inventarlas cuesta credibilidad.
- **Temporizador de exposición:** convierte la defensa en un espectáculo y distrae del flujo.

---

## 11. Cómo se ve cada principio en 10 segundos

Esta tabla es la que permite a Carlos demostrar los 5 principios sin decir “aplicamos los 5 principios”.

| Principio | Qué se hace en pantalla | Qué se dice | Quién |
|---|---|---|---|
| Simplicidad | Se muestra la ruta de 3 etapas con un solo botón primario | “El paralegal no memoriza siete procesos: sigue tres etapas.” | Carlos |
| Estructura | Se abre la pestaña “Mapa del proceso”: 7 tarjetas = 7 diagramas | “Cada tarjeta corresponde a un proceso del SRS, ni una más.” | Carlos |
| Consistencia | Se comparan dos tarjetas de módulos distintos: mismo icono, badge y píldora | “La misma tarjeta en los tres módulos: el usuario no reaprende.” | Carlos |
| Tolerancia | Se escribe `2026-1` en el correlativo y aparece el error; luego `001` y se copia | “No se escribe el código: se elige. El error de tipeo es imposible.” | Carlos |
| Accesibilidad | Se navega con Tab y Enter; se muestra el foco y el contraste | “Todo se recorre con teclado y el contraste cumple AA.” | Carlos |

---

## 12. Qué se decide y qué queda abierto

### Decide el equipo esta semana

| Decisión | Opción recomendada | Alternativa | Consecuencia si se elige mal |
|---|---|---|---|
| ¿Consola o wizard como pantalla principal? | Consola con ruta interna | Wizard puro | Pierde identidad y visibilidad de los 7 procesos |
| ¿El estado persiste? | No, solo sesión | `sessionStorage` | Rompe la regla del dato y abre una objeción innecesaria |
| ¿El abogado aprueba en el hub o en CryptPad? | En CryptPad; el hub solo muestra el paso | Botón de aprobación local | Sugiere firma electrónica que no existe |
| ¿Se muestran varios casos? | Uno solo, `EXP-2026-001` | Cola ficticia | Obliga a inventar datos y resta credibilidad |
| ¿La checklist se imprime? | Sí, una página | Solo pantalla | Pierde el “comprobante de entrega” del P7 |

### Queda abierto (no bloquea la construcción)

- **Logo definitivo:** si no llega, se usa la “M” geométrica modular y se declara como provisional.
- **Enlaces reales:** se cargan en `config.js` el día del ensayo; hasta entonces, estado “pendiente de configuración”.
- **Texto exacto de los prompts:** se transcribe del Apéndice C; si no alcanza, las tarjetas de respaldo se marcan como tales.

---

## 13. Plan de construcción en 18 horas

| Bloque | Horas | Qué se entrega | Criterio de “hecho” |
|---|---|---|---|
| **Día 14 — esqueleto** | 4 h | Tokens, cabecera, selector de perfil, ruta de 3 etapas | Se navega de perfil a etapa 1 sin recargar |
| **Día 15 — módulos y ayudas** | 6 h | 3 módulos con tarjetas, badges, prompts, generador de nombres | Copiar los 4 prompts y generar `EXP-2026-001_P4_BorradorEscrito_v1.docx` |
| **Día 16 — piel y cierre** | 4 h | Consola, cinta de trazabilidad, checklist bloqueante, impresión | “Listo para abogado” solo se habilita con las 3 casillas |
| **Día 16 — calidad** | 2 h | Teclado, contraste, `prefers-reduced-motion`, `README`, enlaces reales | Recorrido completo con Tab, sin errores de consola |
| **Colchón** | 2 h | Recortes y ensayo cronometrado | Dos pasadas de 15:00 |

**Punto de congelamiento:** martes 16 a las 18:00. A esa hora se decide si la consola entra o si se presenta la versión H1 pura. Ninguna funcionalidad se toca después.

---

## 14. Una frase para cerrar la discusión

> **El hub no es el sistema: es la señalización del sistema.** Su trabajo es que el paralegal no se pierda entre dos herramientas distintas y que el jurado vea, en una sola pantalla, que las tres capas son un solo producto.
