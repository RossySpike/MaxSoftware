# Reporte Técnico y de Defensa Final — Suite Integrada Max Software

**Basado en:**
- Instrucciones oficiales de evaluación: [`docs/Defensa y Diseño final.pdf`](file:///tmp/MaxSoftware/docs/Defensa%20y%20Dise%C3%B1o%20final.pdf)
- Versión final de exposición leída en disco: [`propuestas/demo_simulada_maxsoftware.html`](file:///tmp/MaxSoftware/propuestas/demo_simulada_maxsoftware.html)
- Documentación de soporte del proyecto: [`docs/DVMaxSoftware.pdf`](file:///tmp/MaxSoftware/docs/DVMaxSoftware.pdf), [`docs/SRSMaxSoftware.pdf`](file:///tmp/MaxSoftware/docs/SRSMaxSoftware.pdf), [`docs/ResumenDiseñoInterfaces.pdf`](file:///tmp/MaxSoftware/docs/ResumenDise%C3%B1oInterfaces.pdf) y [`docs/ResumenDiseñoactividades.pdf`](file:///tmp/MaxSoftware/docs/ResumenDise%C3%B1oactividades.pdf)
- Guía operativa de clics para la demo: [`propuestas/08-guia-paso-a-paso-flujo-de-valor.md`](file:///tmp/MaxSoftware/propuestas/08-guia-paso-a-paso-flujo-de-valor.md)

---

## 1. Ficha de Evaluación y Reglas Formales (`Defensa y Diseño final.pdf`)

La evaluación corresponde al componente **DISEÑO / Exposición – Defensa final**, con una ponderación total del **20 % (4 puntos)** distribuida en cinco criterios obligatorios:

| # | Criterio exigido en `Defensa y Diseño final.pdf` | Puntuación | Dónde se evidencia en `demo_simulada_maxsoftware.html` |
| :-: | :--- | :-: | :--- |
| **1** | **Arquitectura de la Solución Informática**¹ final conformada por los recursos comerciales que fueron elegidos y el flujo de valor *(Diagramas y explicación)*. ¹ *Incluye las estructuras de almacenamiento que apliquen.* | **1.00 pto** | Módulo 1 (`Orquestador y Flujo` → subpestaña `Arquitectura 3 Capas y Flujo de Valor`) + estructura de 5 carpetas E2EE, Índice Maestro, Kanban, Calendario, contexto IA aislado y estado persistente. |
| **2** | **Diseño del aspecto e identidad** de la Solución Informática. | **0.25 pto** | Identidad gráfica Max Software (`getMaxLogoSVG()`, `.ms-top-stripe`, paleta institucional cálida + diferenciación por módulo, tipografía e iconografía SVG, modo claro/oscuro y hoja `.doc-paper`). |
| **3** | **Elementos de usabilidad presentes** valorados según las características de los usuarios potenciales. | **0.25 pto** | Perfiles `ACT-01` (Asistente Legal), `ACT-02` (Abogado Supervisor) y `ACT-03` (Cliente) + los 5 principios (`Simplicidad`, `Estructura`, `Consistencia`, `Tolerancia a errores`, `Accesibilidad`) implementados en la UI. |
| **4** | **Demostración de cada componente** aplicada a las características del mercado a apoyar, realizada con las herramientas elegidas. | **2.00 ptos** | Recorrido interactivo por los 3 módulos de la suite aplicados al Bufete Goodman (`Orquestador y Flujo`, `Bóveda Documental E2EE` y `Copiloto Jurídico IA`). |
| **5** | **Demostración del flujo de valor.** | **0.50 pto** | Ejecución en vivo del ciclo completo de 7 procesos sobre un expediente real o ingresado en `P5` (`P5 → P6 → P1 → P2 → P3 → P4 → Retorno → P7`), culminando con la firma del Abogado Supervisor. |
| | **TOTAL** | **4.00 ptos (20%)** | |

### Reglas logísticas y de presentación obligatorias
- **Fechas:** 16 de diciembre (NRC 15672) y 17 de diciembre (NRC 16354) en horario de clase.
- **Duración máxima:** **15 minutos en total** para toda la empresa exponente.
- **Participación individual:** **Todos los integrantes del equipo deben exponer**; quien no asista o no exponga pierde la nota completa de la evaluación.
- **Logística y formalidad:** Solo permanece en sala la empresa que expone. El equipo es responsable de su **video beam y laptop**, transiciones rápidas entre equipos y **vestimenta formal coherente** entre todos los integrantes.

### Reparto sugerido para los 4 integrantes de Max Software (≤ 15 min)

| Tiempo | Bloque de exposición | Integrante sugerido (`DVMaxSoftware.pdf`) | Criterio evaluado |
| :--- | :--- | :--- | :--- |
| **0:00 – 1:30** | Contexto del Bufete Goodman, 3 cuellos de botella y solución en 3 capas | **C. Barrios** (Analista Funcional) | Introducción al mercado a apoyar |
| **1:30 – 5:00** | Arquitectura, recursos comerciales, estructuras de almacenamiento, aspecto/identidad y usabilidad por perfiles | **G. Moncada** (Arquitecto de Software) | Criterio 1 (1.00) + Criterio 2 (0.25) + Criterio 3 (0.25) |
| **5:00 – 10:30** | Demo de Módulo 1 (`Orquestador`), Módulo 2 (`Bóveda E2EE`: P5 admisión, P6 carpetas/permisos, Kanban y Alerta 72h) y Módulo 3 (`Copiloto IA`: P1–P4 con retorno a bóveda) | **J. Camero** (Desarrollador) | Criterio 4 (2.00) + Criterio 5 (0.50) |
| **10:30 – 13:30** | Cierre del flujo de valor (`P7`: auditoría IA, checklist paralegal, cambio a `ACT-02` Abogado Supervisor, aprobación/sello digital) y métricas de impacto | **C. Greham** (Analista Funcional) | Criterio 5 (0.50) + Cierre |
| **13:30 – 15:00** | Margen de seguridad / preguntas rápidas del jurado | Todo el equipo | Contingencia (< 15:00 min) |

> [!NOTE]
> **Relación entre la arquitectura conceptual comercial y el simulador de exposición:**
> En la documentación de análisis y requisitos (`SRSMaxSoftware.pdf` y `DVMaxSoftware.pdf`), la solución comercial combina un **Portal Web propio (Max Software)** con dos plataformas especializadas en nube: **CryptPad** (repositorio colaborativo cifrado de extremo a extremo, formularios, Kanban y calendario) y **Prudencia.ai** (copiloto jurídico con aislamiento por expediente y trazabilidad por citas).
> En [`demo_simulada_maxsoftware.html`](file:///tmp/MaxSoftware/propuestas/demo_simulada_maxsoftware.html), esas tres capas se presentan **unificadas bajo la marca y arquitectura visual de Max Software** (`Orquestador y Flujo`, `Bóveda Documental (E2EE)` y `Copiloto Jurídico IA`) como una aplicación web autocontenida. Esto permite demostrar con fidelidad cada componente, regla de negocio y paso del flujo de valor durante los 15 minutos de defensa sin riesgo de latencia o fallos de red externos.

---

## 2. Arquitectura de la Solución Informática, Recursos Comerciales y Estructuras de Almacenamiento (Criterio 1 — 1.00 pto)

Siguiendo el marco de diseño de [`ResumenDiseñoactividades.pdf`](file:///tmp/MaxSoftware/docs/ResumenDise%C3%B1oactividades.pdf), la arquitectura se define por la articulación de **Hardware + Software + Redes/Protocolos** orientada a cubrir los requerimientos no funcionales críticos del sector legal: **confidencialidad, integridad probatoria, aislamiento entre clientes y continuidad operativa sin instalación local**.

### 2.1 Capas de Hardware, Software y Redes

1. **Hardware (Estaciones cliente):**
   - PCs / laptops del equipo jurídico (`ACT-01` Asistente Legal y `ACT-02` Abogado Supervisor) para análisis documental, revisión Kanban y edición/aprobación de escritos.
   - Dispositivos móviles o navegadores de escritorio del usuario externo (`ACT-03` Cliente) para completar únicamente el formulario de admisión cifrado (`P5`).
   - No requiere servidores propios en sitio (*on-premise*) ni estaciones de alto cómputo local; todo corre en navegador web moderno.
2. **Software (3 Módulos Integrados en `demo_simulada_maxsoftware.html`):**
   - **Módulo 1 · Orquestador y Flujo (`Portal del Paralegal`):** Desarrollo propio en HTML5, CSS3 y JavaScript ES6. Centraliza el acceso a los 3 bloques operativos (`Etapa 1: Admisión y Expediente`, `Etapa 2: Análisis Jurídico IA`, `Etapa 3: Control y Entrega`), el **Generador Automático de Nomenclatura**, la **Biblioteca de Prompts en Un Clic (`P1, P2, P3, P4, P7`)** y el mapa arquitectónico.
   - **Módulo 2 · Bóveda Documental (E2EE)** *(recurso comercial equivalente a CryptPad en el diseño conceptual)*: Proveedor del repositorio cifrado de extremo a extremo, formularios de admisión (`P5`), estructura de carpetas e Índice Maestro (`P6`), tablero Kanban de 5 estados, calendario con alertas de 72 h y flujo de entrega (`P7`).
   - **Módulo 3 · Copiloto Jurídico IA** *(recurso comercial equivalente a Prudencia.ai en el diseño conceptual)*: Motor de análisis jurídico aislado por expediente encargado de estructurar entrevistas (`P1`), construir cronologías ascendentes con contraste documental (`P2`), auditar contratos frente a la plantilla del bufete (`P3`), generar borradores editables `.doc/.docx` con marcas `[VERIFICAR]` (`P4`) y verificar completitud previa a entrega (`P7`).
3. **Redes, Protocolos y Control de Acceso:**
   - Acceso web estándar sobre transporte cifrado en red institucional / externa.
   - Cifrado de extremo a extremo (E2EE) en la capa documental y **control de acceso basado en rol (`ACT-01`, `ACT-02`, `ACT-03`)**: el cliente (`ACT-03`) queda estrictamente confinado al formulario `P5` y cualquier intento de ingresar a módulos internos genera bloqueo `BLOQUEADO (403)` registrado en `securityLog`.

### 2.2 Diagrama de Arquitectura de 3 Módulos y Barreras de Aislamiento

```mermaid
flowchart TB
    subgraph Actores["Usuarios Potenciales (Perfiles del Bufete Goodman)"]
        ACT03["ACT-03 · Cliente Externo<br/>María Elena Gómez / Camila Salazar"]
        ACT01["ACT-01 · Asistente Legal (Paralegal)<br/>Lic. Mariana Gómez"]
        ACT02["ACT-02 · Abogado Supervisor<br/>Dr. José Caramelo"]
    end

    subgraph Suite["Suite Integrada Max Software (demo_simulada_maxsoftware.html)"]
        M1["Módulo 1 · Orquestador y Flujo<br/>- Arquitectura y Flujo de Valor<br/>- Espacio del Paralegal (3 Etapas)<br/>- Generador de Nomenclatura<br/>- Biblioteca de Prompts (P1-P4, P7)"]

        subgraph M2["Módulo 2 · Bóveda Documental (E2EE)"]
            P5["P5 · Formulario de Admisión<br/>+ Comprobante con Hash E2EE"]
            P6["P6 · Carpeta e Índice Maestro<br/>(01_Admision .. 05_Plantillas)<br/>+ Matriz de Permisos por Rol"]
            P7K["P7 · Tablero Kanban (5 columnas)<br/>+ Calendario (Alerta 72h)<br/>+ Entrega y Sello Digital"]
        end

        subgraph M3["Módulo 3 · Copiloto Jurídico IA"]
            ISO["Contenedor Aislado por Expediente<br/>(EXP-2026-001 / 002 / 003 / nuevos)<br/>Bloqueo cruzado: NO CONSTA"]
            P14["P1 Entrevista · P2 Cronología<br/>P3 Contrato · P4 Borrador DOCX<br/>P7 Auditoría de Completitud"]
            ISO --> P14
        end
    end

    ACT03 -->|"Solo Formulario P5<br/>(BLOQUEADO 403 en capas internas)"| P5
    ACT01 -->|"Acceso operativo completo"| M1
    ACT01 -->|"Editar / Subir / Organizar (Miembro/a)"| M2
    ACT01 -->|"Ejecutar prompts y redactar borrador"| M3
    ACT02 -->|"Solo lectura / Comentar (Espectador)"| P6
    ACT02 -->|"Revisión 2 clics + Aprobar y Firmar"| P7K

    M1 -->|"Estandariza nombres y lanza prompts"| M2
    M1 -->|"Copia prompt y abre proceso"| M3
    P5 -->|"Validar y Crear Expediente"| P6
    P6 -->|"Recaudos verificados"| M3
    P14 -->|"Retorno versionado DOCX<br/>a 04_Borradores_Escritos"| P6
    P6 -->|"Listo para abogado"| P7K
```

### 2.3 Diagrama de Contexto (Entradas y Salidas del Sistema)

```mermaid
flowchart LR
    C["Cliente (ACT-03)"] -->|"Solicitud, relato, recaudos iniciales y consentimiento (P5)"| SYS(("Suite Integrada<br/>Max Software"))
    SYS -->|"Comprobante de recepción P5 con Hash E2EE"| C

    AL["Asistente Legal (ACT-01)"] -->|"Validación de ingreso, nomenclatura, recaudos PDF, prompts P1-P4/P7, checklist"| SYS
    SYS -->|"Carpetas 01-05, Índice Maestro, cronología con citas, borrador DOCX, alertas <72h"| AL

    AS["Abogado Supervisor (ACT-02)"] -->|"Observaciones de revisión o aprobación/firma final"| SYS
    SYS -->|"Borrador trazable en 04_Borradores_Escritos, alertas Kanban, Sello Digital"| AS
```

### 2.4 Estructuras de Almacenamiento Aplicadas *(Nota al pie 1 del PDF)*

En `demo_simulada_maxsoftware.html`, el almacenamiento se organiza en seis estructuras complementarias sincronizadas sobre la clave de persistencia local del simulador (`localStorage`: `maxsoftware_demo_simulada_v3`, objeto raíz `state`):

1. **Estructura Jerárquica de Carpetas del Expediente (`01` a `05`)**:
   Cada expediente (`EXP-2026-001`, `EXP-2026-002`, `EXP-2026-003` y los creados dinámicamente desde `P5`) replica exactamente cinco subcarpetas en la Bóveda Documental:
   - `01_Admision`: ficha cifrada generada en `P5` (`_P5_FichaAdmision_v1.pdf`).
   - `02_Recaudos_Probatorios`: contratos, addenda, estados de cuenta, capturas, actas y cálculos aportados por el cliente o incorporados por el paralegal (`_P6_...`).
   - `03_Analisis_IA`: salidas consolidadas del Copiloto IA (por ejemplo, cronología y resumen exportado desde `P2`).
   - `04_Borradores_Escritos`: borradores editables `.docx` retornados desde `P4` listos para control paralegal y firma del Abogado Supervisor.
   - `05_Plantillas_Institucionales`: modelos oficiales del Bufete Goodman (`Plantilla_Institucional_Escrito_BufeteGoodman_v2.docx` y `Checklist_Clausulas_Esenciales_Contratos_v3.pdf`).

2. **Índice Maestro y Registro de Documentos (`case.documents[]`)**:
   Tabla estructurada por documento con metadatos completos para trazabilidad:
   `{ id, piece, name, folder, format, version, size, pages, verified, hash, excerpt }`.
   El campo `hash` simula la huella criptográfica E2EE, `verified` indica si pasó el control documental `P6`, y `excerpt` permite inspeccionar citas exactas en modales sin abrir aplicaciones externas.

3. **Convención Estricta de Nomenclatura (`state.naming`)**:
   Generada desde listas desplegables cerradas en el Módulo 1 mediante el patrón:
   ```text
   EXP-{Año}-{Correlativo}_{ApellidoLimpio}_{Proceso}_{TipoDocumento}_v{Version}.{ext}
   Ejemplo real: EXP-2026-001_Gomez_P4_BorradorEscrito_v1.docx
   ```

4. **Estructura del Tablero Kanban (`case.kanbanCol` y `case.tags`)**:
   Cada expediente posee un estado exclusivo dentro de **5 columnas**:
   `Por revisar / Ingreso` → `En trámite / Actuación activa` → `En espera / Observado` → `Listo para abogado` → `Aprobado y firmado`, junto con etiquetas estructuradas (`resp:m-gomez`, `asunto:laboral|civil|mercantil`, `etapa:...`).

5. **Estructura de Agenda y Alertas (`state.calendarEvents[]`)**:
   Cada evento almacena `{ id, caseId, type, title, location, responsable, action, start, reminderHours }`. La regla `reminderHours: 72` alimenta la función `getUrgentAlerts72h()`, que detecta vencimientos o audiencias con menos de 72 horas restantes (por ejemplo, `EV-001` de `EXP-2026-001` programado a `+66 h`, disparando `ALERTA PREVENTIVA 72 HORAS ACTIVADA`).

6. **Contenedor Aislado IA (`p1`, `p2`, `p3`, `p4`, `p7`), Checklist de Entrega (`entrega`) y Bitácora (`securityLog[]`)**:
   - Cada expediente mantiene su propio espacio aislado (`prudenciaRef`, transcripción `p1`, cronología `p2`, hallazgos `p3`, `draftHtml` y `exportedVersion` en `p4`, verificación `p7`), impidiendo contaminación cruzada entre clientes.
   - El nodo `entrega` guarda `{ status, checklist[], observations[], approvedAt, approvedBy }` incluyendo el sello digital al aprobar.
   - `securityLog[]` registra cada evento de auditoría con `{ ts, actor, action, result }` (`PERMITIDO (200)`, `BLOQUEADO (403)`, `INCORPORADO E2EE`).

---

## 3. Flujo de Valor dentro del Diseño (`demo_simulada_maxsoftware.html`) (Criterios 1 y 5)

El diseño de `demo_simulada_maxsoftware.html` resuelve de raíz los tres cuellos de botella identificados en el diagnóstico del Bufete Goodman (`DVMaxSoftware.pdf`):
- **Cuello 1 (Tiempo):** armado manual inicial de ~2 horas por caso y ~45 minutos por borrador repetitivo.
- **Cuello 2 (Exactitud y retrabajo):** 10 % a 15 % de errores formales y 2 a 3 rondas de devolución entre paralegal y abogado.
- **Cuello 3 (Visibilidad y confidencialidad):** seguimiento telefónico/ad-hoc sin alertas preventivas ni separación estricta por rol.

Para eliminar estos tres problemas, el diseño organiza todo el ciclo productivo en **3 Etapas lineales y 7 Procesos encadenados (`P5 → P6 → P1 → P2 → P3 → P4 → Retorno → P7`)**:

```mermaid
flowchart LR
    P5["P5 · Admisión E2EE<br/>(Cliente ACT-03)<br/>Ingreso sin fricción + Hash"] --> P6["P6 · Expediente E2EE<br/>(Asistente ACT-01)<br/>5 Carpetas + Índice + Nomenclatura"]
    P6 --> P1["P1 · Entrevista IA<br/>Extracción + Vacíos NO CONSTA"]
    P1 --> P2["P2 · Cronología IA<br/>Hitos + Contradicciones + Citas"]
    P2 --> P3["P3 · Revisión Contrato<br/>Cláusulas vs Plantilla Oficial"]
    P3 --> P4["P4 · Borrador DOCX<br/>Marcas [VERIFICAR] editables"]
    P4 -->|"Retorno DOCX versionado"| F04["Carpeta 04_Borradores_Escritos<br/>+ Checklist Entrega"]
    F04 --> P7["P7 · Control y Firma<br/>IA Verificación + Kanban + Alerta 72h<br/>+ Aprobación ACT-02 (Sello Digital)"]
```

### Desglose del valor agregado en cada tramo del diseño

1. **Etapa 1 — Admisión y Expediente (`P5` → `P6`):**
   - **Ingreso directo sin transcripción manual (`P5`):** El cliente (`ACT-03`) llena los datos, motivo, relato, adjuntos iniciales y consentimiento informado en un formulario cifrado. Un clic en `Rellenar ejemplo demo` precarga un caso completo (*Camila Salazar Mendoza — Incumplimiento contractual*, RIF `J-40819221-5`).
   - **Conversión automática en expediente estructurado:** Al enviar, el sistema emite un `COMPROBANTE P5` verificable y habilita al paralegal (`ACT-01`) el botón `Validar y Crear Expediente`. En ese instante, la función `buildRichCaseFromAdmission()` genera automáticamente el nuevo código correlativo (`EXP-2026-006`), crea las **5 carpetas**, inserta los documentos base, añade la tarjeta al Kanban en `Por revisar / Ingreso` y deja poblados los módulos `P1–P4` y `P7` listos para demostrar todo el flujo incluso en casos recién ingresados.
   - **Cero caos documental (`P6`):** El `Generador Automático de Nomenclatura` y la vista de `Carpeta e Índice Maestro` garantizan nombres unívocos, estado de verificación por recaudo y control explícito de permisos (`Miembro/a`, `Espectador`, `Bloqueado`).

2. **Etapa 2 — Análisis Jurídico IA (`P1` → `P2` → `P3` → `P4` → Retorno):**
   - **De cero alucinaciones a trazabilidad estricta:** Desde el Módulo 1, la `Biblioteca de Prompts en Un Clic` permite copiar cualquier prompt (`P1, P2, P3, P4, P7`) o enviarlo directamente al Módulo 3 con `Usar en Copiloto IA →`.
   - **`P1 · Entrevista`:** Convierte notas dispersas en tabla estructurada separando hechos verificados de ausencias documentales marcadas con la etiqueta roja `NO CONSTA`.
   - **`P2 · Cronología y Resumen`:** Ordena los hechos cronológicamente (12 hitos en `EXP-2026-001`), resalta automáticamente alertas (`CONTRADICCIÓN` entre salario vigente USD 1.550,00 vs. propuesta de liquidación, cambio de abogado representante vs. acta de audiencia, y ausencia de actuaciones post-28/10/2026), y permite hacer clic en cada chip verde de cita (`cite-chip`) para abrir el modal `Contraste Documental` con el extracto exacto del recaudo fuente. Además ofrece resumen ejecutivo (≤ 300 palabras) y guardado directo en `03_Analisis_IA`.
   - **`P3 · Revisión Contrato`:** Audita cláusulas esenciales contra `Checklist_Clausulas_Esenciales_Contratos_v3.pdf`, clasificando omisiones y contradicciones por severidad (`Alta`, `Media`, `Baja`). En `EXP-2026-002` detecta vigencia invertida (`01/11/2026` a `30/09/2026`), contradicción de honorarios (`USD 45.000` vs. `USD 54.000`) y omisión de jurisdicción.
   - **`P4 · Borrador DOCX` y Retorno:** Genera un escrito legal editable (`contenteditable`) sobre la plantilla institucional `.doc-paper` con campos resaltados `[VERIFICAR]`, exportable a Word (`.doc`) y retornable con un clic (`Devolver a 04_Borradores_Escritos`) hacia la Bóveda Documental, incrementando versión (`v1`, `v2`...) y marcando automáticamente el checklist de entrega.

3. **Etapa 3 — Control y Entrega (`P7`):**
   - **Auditoría IA previa (`P7 · Verificación IA`):** Resume el estado por carpeta (`01`–`04`) y recuerda explícitamente en interfaz que *«El Copiloto IA verifica completitud documental y citas, pero no emite aprobación jurídica ni sustituye la firma del abogado supervisor»*.
   - **Control visual y preventivo:** El `Tablero Kanban` muestra el avance por columnas (con movimiento por drag-and-drop o acceso rápido `Mover a «Listo para abogado» →`), mientras el `Calendario` activa la franja roja `ALERTA PREVENTIVA 72 HORAS ACTIVADA` para evitar vencimientos procesales.
   - **Cierre humano supervisado (`Entrega y Aprobación`):** El paralegal completa el checklist de 4 pasos y cambia el estado a `Listo para abogado`; el Abogado Supervisor (`ACT-02`, Dr. José Caramelo) revisa el borrador retornado sin riesgo de alterar archivos fuente (`Espectador`) y decide en **2 clics**: `Aprobar y Firmar` (estampando `SELLO DIGITAL` y pasando la tarjeta Kanban a `Aprobado y firmado`) o `Devolver con observaciones`.

### Expedientes operativos listos para demostrar

| Código | Cliente / Asunto | Órgano / Referencia | Hallazgos clave en la demo |
| :--- | :--- | :--- | :--- |
| **`EXP-2026-001`** *(Caso principal)* | **María Elena Gómez** vs. Logística del Sur C.A. *(Laboral)* | Inspectoría del Trabajo DC (`INSP-CCS-2026-4419`) | Audiencia en **+66 h** (`ALERTA 72 HORAS`), 7 recaudos (A–G), 12 hitos cronológicos, 3 contradicciones, 4 vacíos `NO CONSTA`, cláusula de jurisdicción omitida. |
| **`EXP-2026-002`** | **José Ochoa Guzmán** vs. TechSoluciones Carabobo *(Civil/Mercantil)* | Juzgado 3ro 1ra Inst. Civil y Mercantil (`CIV-CAR-2026-0118`) | Contrato con vigencia invertida, precio contradictorio (USD 45.000 vs. 54.000), ausencia de jurisdicción y cobro de facturas por USD 12.500. |
| **`EXP-2026-003`** | **Andrés Morales** vs. Distribuidora Andina S.A. *(Laboral)* | Tribunal 5to Laboral AMC (`LAB-CCS-2026-1904`) | Cálculo actuarial de prestaciones e intereses por USD 8.420,00; faltan recibo de utilidades 2025 y cédulas de 2 testigos. |
| **`EXP-2026-006`** *(Dinámico desde P5)* | **Camila Salazar Mendoza** *(Incumplimiento contractual)* | Creado en vivo desde `P5` | Demuestra la generación automática de expediente, 5 carpetas, Kanban, `P1–P4` completos y `P7` funcional sin datos vacíos. |

---

## 4. Diseño del Aspecto e Identidad de la Solución Informática (Criterio 2 — 0.25 pto)

La identidad visual en [`demo_simulada_maxsoftware.html`](file:///tmp/MaxSoftware/propuestas/demo_simulada_maxsoftware.html) traduce la marca **Max Software** a un entorno jurídico sobrio, de alto contraste y visualmente coherente en todos los módulos y documentos generados.

| Elemento de diseño | Implementación exacta en `demo_simulada_maxsoftware.html` | Propósito e impacto en el mercado legal |
| :--- | :--- | :--- |
| **Logotipo geométrico y franja heritage** | SVG propio `getMaxLogoSVG()` (fondo `#3E2723`, marco `#B45309`, trazo geométrico M en `#D97706`, base `#FAF8F5`) + cinta superior de 5 bandas ámbar/café (`.ms-top-stripe`: `#F59E0B`, `#D97706`, `#B45309`, `#78350F`, `#3E2723`). | Presencia institucional inmediata en cabecera, formularios externos (`P5`), comprobantes y documentos exportados. |
| **Paleta de color calibrada** | Fondo base papel cálido (`#FAF8F5`), superficies blancas (`#FFFFFF`), texto carbón (`#1A1D24`), marrón corporativo (`#3E2723`), acento principal ámbar (`#D97706` / `#B45309`) + soporte de **Modo Oscuro** (`[data-theme="dark"]`, fondo `#0F1219`). | Evita fatiga visual durante jornadas largas de lectura documental manteniendo elegancia corporativa. |
| **Codificación semántica por módulo** | Módulo 1 (`Orquestador`): ámbar (`#D97706`); Módulo 2 (`Bóveda Documental E2EE`): azul (`#2563EB`); Módulo 3 (`Copiloto Jurídico IA`): verde institucional (`#0F5132` / `#198754`). Alertas críticas en rojo (`#DC2626`) y revisiones humanas en amarillo (`#FEF08A`). | El usuario sabe en todo momento en qué capa está operando: si orquesta, resguarda prueba o consulta IA. |
| **Tipografía dual funcional** | Interfaz operativa en `"Inter", "Segoe UI", system-ui` + `ui-monospace` (`tabular-nums`) para códigos `EXP-`, hashes E2EE y versiones + **Georgia serif** exclusiva dentro de la hoja jurídica `.doc-paper`. | Separa visualmente los controles de software del texto legal formal de un escrito jurídico. |
| **Iconografía limpia (sin emojis)** | Helper vectorial `ico()` basado en SVG nítidos para controles de tema (`sun`/`moon`) y notificaciones (`toast`), junto a marcadores tipográficos sobrios. | Aspecto profesional uniforme sin depender de emojis ni fuentes externas inestables. |
| **Continuidad de identidad de punta a punta** | La misma línea gráfica viaja desde la cabecera de la suite → Formulario `P5` → `COMPROBANTE P5` → Plantilla `.doc-paper` (título `#3E2723` con línea inferior `#D97706`, subtítulos `#0F5132`, tabla con cabecera ámbar) → exportación Word `.doc`. | Garantiza que todo documento entregado al cliente o al tribunal proyecte el estándar oficial del Bufete Goodman. |

---

## 5. Elementos de Usabilidad Valorados según Usuarios Potenciales (Criterio 3 — 0.25 pto)

Con base en los lineamientos de [`ResumenDiseñoInterfaces.pdf`](file:///tmp/MaxSoftware/docs/ResumenDise%C3%B1oInterfaces.pdf) (perfiles demográficos, actividades, ambiente físico y normas ISO 9241), el diseño adapta su interacción a tres perfiles reales del bufete:

### 5.1 Valoración según las características de los 3 usuarios potenciales

| Actor / Rol | Perfil y entorno de uso | Riesgos de usabilidad mitigados | Respuestas concretas implementadas en la interfaz |
| :--- | :--- | :--- | :--- |
| **`ACT-01` · Asistente Legal (Paralegal)** *(Lic. Mariana Gómez)* | Uso diario intensivo (desktop en oficina), alta carga operativa multi-caso, habilidad digital media-alta, presión por plazos procesales. | Sobrecarga cognitiva entre herramientas, errores al nombrar archivos, olvido de citas o vencimientos. | Organización lineal en **3 Etapas**, generador cerrado de nomenclatura sin tipeo de formato, biblioteca de prompts en 1 clic (`Usar en Copiloto IA →`), calendario con alerta preventiva roja a < 72 h. |
| **`ACT-02` · Abogado Supervisor** *(Dr. José Caramelo)* | Uso intermitente enfocado en revisión y firma (laptop o tablet), poco tiempo disponible, perfil jurídico senior no interesado en configuración técnica. | Fricción para ubicar borradores finales o riesgo de sobrescribir carpetas por accidente. | Selector de perfil lo lleva directo a `Entrega y Aprobación`; permiso de repositorio bloqueado a `Espectador` (solo lectura); revisión del borrador y decisión (`Aprobar y Firmar` / `Devolver con observaciones`) en **2 clics**. |
| **`ACT-03` · Cliente Externo** *(María Elena Gómez / solicitante)* | Uso esporádico desde móvil o navegador doméstico, familiaridad tecnológica variable, carga emocional por su conflicto legal. | Abandono de formularios complejos, confusión técnica o exposición accidental a expedientes internos. | Vista estrictamente aislada al `P5 · Formulario de Admisión` con campos claros, etiqueta arriba del campo, consentimiento informado explícito, comprobante inmediato y bloqueo automático `403` ante cualquier intento de navegación interna. |

### 5.2 Cumplimiento de los 5 Principios de Usabilidad (`ResumenDiseñoInterfaces.pdf`)

1. **Simplicidad:** La navegación principal se resume en `1 Caso · 3 Módulos · 7 Procesos`, agrupados en **3 etapas** visibles en el `Espacio del Paralegal`. Los flujos del cliente (`P5`) y del supervisor (`Entrega`) ocultan toda complejidad operativa innecesaria.
2. **Estructura:** Jerarquía visual clara mediante tarjetas delimitadas por módulo, una estructura fija de **5 subcarpetas (`01`–`05`)**, una secuencia de **5 columnas Kanban** codificadas por color de borde izquierdo, y tablas uniformes en `P1`, `P3`, `P7` e `Índice Maestro`.
3. **Consistencia:** Los mismos códigos de color, nomenclatura (`EXP-AAAA-NNN_Apellido_Pn_Tipo_vN.ext`), iconos SVG y barra superior de estado (perfil activo + caso activo + conmutador de tema) permanecen estables en toda la experiencia.
4. **Tolerancia a errores:**
   - El generador de nomenclatura restringe Año, Proceso (`P1–P7`), Tipo de Documento, Versión y Formato a **listas cerradas**, eliminando errores de sintaxis humana.
   - Los vacíos probatorios se resaltan automáticamente como `NO CONSTA` y los datos pendientes de validación legal se enmarcan como `[VERIFICAR]` dentro del borrador.
   - El contexto del Copiloto IA bloquea consultas cruzadas entre expedientes y el control de roles registra `BLOQUEADO (403)` para proteger la confidencialidad.
5. **Accesibilidad e identidad:** Alto contraste en modo claro y modo oscuro (`[data-theme="dark"]`), soporte de movimiento reducido (`@media (prefers-reduced-motion: reduce)`), indicadores de foco visibles (`:focus-visible`), jerarquía tipográfica clara y mensajes retroalimentados con toasts informativos tras cada acción.

---

## 6. Síntesis para la Demostración en Vivo (Criterios 4 y 5 — 2.50 ptos)

Durante la exposición, el equipo demuestra los componentes y el flujo de valor directamente sobre [`demo_simulada_maxsoftware.html`](file:///tmp/MaxSoftware/propuestas/demo_simulada_maxsoftware.html) siguiendo el guión operativo paso a paso de [`08-guia-paso-a-paso-flujo-de-valor.md`](file:///tmp/MaxSoftware/propuestas/08-guia-paso-a-paso-flujo-de-valor.md):

1. **Demostración de Componentes aplicadas al mercado legal (2.00 ptos):**
   - **Orquestador y Flujo (`Módulo 1`):** Mostrar el mapa de 3 módulos, seleccionar `EXP-2026-001`, generar un nombre oficial (`EXP-2026-001_Gomez_P4_BorradorEscrito_v1.docx`) y disparar un prompt jurídico en 1 clic.
   - **Bóveda Documental E2EE (`Módulo 2`):** Demostrar el aislamiento del cliente (`ACT-03`) en `P5`, el bloqueo `403`, la estructura de 5 carpetas e Índice Maestro (`P6`), el `Tablero Kanban` y la `ALERTA PREVENTIVA 72 HORAS ACTIVADA` del `Calendario` (`EXP-2026-001`).
   - **Copiloto Jurídico IA (`Módulo 3`):** Demostrar el botón `Probar aislamiento entre expedientes`, la extracción con vacíos `NO CONSTA` (`P1`), el contraste documental mediante clic en citas (`P2`), la auditoría de contrato (`P3`) y el borrador `.doc-paper` con marcas `[VERIFICAR]` (`P4`).
2. **Demostración del Flujo de Valor completo (0.50 ptos):**
   - Ingresar un caso nuevo en `P5` (`Rellenar ejemplo demo` → Camila Salazar) → validar ingreso creando automáticamente `EXP-2026-006` con contenido completo → recorrer `P1–P4` en `Copiloto Jurídico IA` → pulsar `Devolver a 04_Borradores_Escritos` → verificar en `P7 · Verificación IA` y `Entrega y Aprobación` → cambiar al perfil `ACT-02` (Dr. José Caramelo) → pulsar `Aprobar y Firmar` verificando la emisión del `SELLO DIGITAL` y el movimiento del expediente a la columna `Aprobado y firmado`.
