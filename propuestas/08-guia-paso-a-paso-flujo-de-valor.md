# Guía Paso a Paso del Flujo de Valor — Suite Integrada Max Software

Esta guía describe, en orden exacto, cómo ejecutar cada proceso del flujo de valor (**P5 → P6 → P1 → P2 → P3 → P4 → Retorno → P7**) dentro de [demo_simulada_maxsoftware.html](file:///tmp/MaxSoftware/propuestas/demo_simulada_maxsoftware.html), desde la admisión cifrada del cliente hasta la aprobación y firma del Abogado Supervisor.

---

## Preparación inicial (Antes de comenzar)

1. Abre `demo_simulada_maxsoftware.html` en el navegador.
2. Si ya habías hecho pruebas antes y quieres volver al estado limpio, haz clic en **`↺ Reiniciar estado`** (en la pantalla de inicio) o **`↺ Reiniciar`** (en la barra superior).
3. En la pantalla de entrada aparecen los tres perfiles del sistema:
   - **`ACT-01 · Principal` — Asistente Legal (Paralegal)** (`Lic. Mariana Gómez`)
   - **`ACT-02 · Supervisión` — Abogado Supervisor** (`Dr. José Caramelo`)
   - **`ACT-03 · Externo` — Cliente** (`María Elena Gómez`)

---

## Paso 0 — Orquestador y Flujo (Capa 1: Orientación, Nomenclatura y Prompts)

1. Haz clic en la tarjeta **`Asistente Legal (Paralegal)`** (`Entrar al Espacio del Paralegal →`).
2. En la pestaña **`🧭 Orquestador y Flujo`**, subpestaña **`🏛️ Arquitectura 3 Capas y Flujo de Valor`**, se muestran los tres módulos integrados:
   - **Módulo 1 · Orquestación (`Portal del Paralegal`):** guía el flujo en 3 etapas y no almacena datos de expedientes.
   - **Módulo 2 · Repositorio E2EE (`Bóveda Documental y Control`):** aloja formularios cifrados, carpetas, Índice Maestro, Kanban y calendario.
   - **Módulo 3 · Copiloto Jurídico (`Copiloto Jurídico IA`):** analiza documentos en espacios aislados por caso con citas verificables.
3. Haz clic en **`🧭 Espacio del Paralegal (3 Etapas · Nomenclatura · Prompts)`** (o en **`Abrir Espacio del Paralegal →`**):
   - Selecciona el caso activo en la lista desplegable superior (por ejemplo, **`EXP-2026-001 / INSP-CCS-2026-4419 — María Elena Gómez vs. Logística del Sur C.A.`**).
   - Recorre las **3 etapas lineales**:
     - **Etapa 1: Admisión y Expediente** (`P5`, `P6`)
     - **Etapa 2: Análisis Jurídico IA** (`P1`, `P2`, `P3`, `P4`)
     - **Etapa 3: Control y Entrega** (`P7`)
   - En **🏷️ Generador Automático de Nomenclatura**, cambia Año, Correlativo, Apellido, Proceso, Tipo de documento, Versión o Formato mediante las listas cerradas y verifica el nombre generado (ej. `EXP-2026-001_Gomez_P4_BorradorEscrito_v1.docx`). Haz clic en **`📋 Copiar nombre`** si deseas copiarlo.
   - En **📋 Biblioteca de Prompts en Un Clic (Copiloto IA)**, puedes copiar cualquier prompt (`📋 Copiar prompt`) o enviarlo directo al Copiloto (`Usar en Copiloto IA →`).

---

## Etapa 1 — Admisión y Expediente (`Bóveda Documental E2EE`)

### Proceso P5 — Admisión y Registro Cifrado del Cliente

**Opción A: Flujo completo desde un cliente nuevo (ej. Camila Salazar Mendoza)**
1. En la barra superior, haz clic en **`🔒 Bóveda Documental (E2EE)`** (o desde el Orquestador en **`Ir a Bóveda Documental →`**).
   - *Opcional para mostrar aislamiento del cliente:* en el selector **`Perfil:`** arriba a la derecha cambia a **`ACT-03 · Cliente (María Elena Gómez)`**. Verás que se bloquea el acceso al repositorio interno y solo queda disponible **`📝 P5 · Formulario de Admisión`**. Luego vuelve a **`ACT-01 · Paralegal (M. Gómez)`** para continuar.
2. En la subpestaña **`📝 P5 · Formulario de Admisión`**:
   - Haz clic en **`⚡ Rellenar ejemplo demo`** (carga los datos de **Camila Salazar Mendoza**, `J-40819221-5`, asunto *Inmobiliario y arrendamientos*, con `Contrato_Arrendamiento_Local12.pdf` y `Notificacion_Extrajudicial.pdf`, más el consentimiento informado marcado).
   - Haz clic en **`🔒 Cifrar en navegador y Enviar Solicitud`**.
3. Se abre automáticamente el modal **`🧾 Comprobante de Registro Cifrado`** (`ADM-2026-003`) con la huella E2EE y el consentimiento otorgado. Haz clic en **`Cerrar`**.
4. En el panel derecho (**`📥 Registros Recibidos en Admisión Cifrada`**), localiza la solicitud pendiente (`ADM-2026-003`) y haz clic en **`✓ Validar y Crear Expediente (EXP-2026-006)`**.
   - El sistema genera automáticamente el código **`EXP-2026-006`**, crea sus 5 subcarpetas cifradas, inicia el Índice Maestro y añade su tarjeta en la columna `Por revisar / Ingreso` del Tablero Kanban.

**Opción B: Usar el caso piloto precargado (`EXP-2026-001`)**
- Puedes revisar en el mismo panel los registros ya validados **`ADM-2026-001`** (María Elena Gómez → `Abrir EXP-2026-001 →`) y **`ADM-2026-002`** (José Ochoa Guzmán → `Abrir EXP-2026-002 →`).

---

### Proceso P6 — Gestión Documental, Carpetas Cifradas, Índice Maestro y Permisos

1. Entra en la subpestaña **`📁 P6 · Carpeta e Índice Maestro`**.
2. En el selector izquierdo (**`🔐 Expediente en Bóveda E2EE`**), elige el expediente con el que vas a trabajar (ej. **`EXP-2026-001 — María Elena Gómez`** o **`EXP-2026-006 — Camila Salazar Mendoza`**).
3. Recorre la **estructura oficial de 5 subcarpetas**:
   - `01_Admision`
   - `02_Recaudos_Probatorios`
   - `03_Analisis_IA`
   - `04_Borradores_Escritos`
   - `05_Plantillas_Institucionales`
4. En la lista de archivos:
   - Haz clic en **`👁️ Ver`** en cualquier recaudo (por ejemplo `Recaudo A` o `Recaudo B`) para abrir el visor cifrado y leer su contenido.
   - Haz clic en el botón de verificación (`✓ Verificado` / `⏳ Pendiente`) para alternar el estado de contraste documental (solo permitido para `ACT-01`).
   - Si deseas agregar un documento adicional, haz clic en **`⬆ Cargar documento`**, completa los datos y pulsa **`🔒 Cifrar y Guardar`**.
5. Haz clic en **`📑 Índice Maestro`** para mostrar el registro único de todas las piezas, sus subcarpetas, versiones y estado de verificación.
6. Haz clic en **`🛡️ Permisos por Rol`** para mostrar la matriz de acceso:
   - **`ACT-01` (Paralegal):** `Editar` (`Miembro/a`)
   - **`ACT-02` (Abogado Supervisor):** `Ver / Comentar` (`Espectador`, solo lectura)
   - **`ACT-03` (Cliente):** `Sin acceso interno` (`Bloqueado`)
   - Haz clic en **`🚫 Probar bloqueo de acceso (403)`** para demostrar cómo el registro de auditoría bloquea acciones no autorizadas.

---

## Etapa 2 — Análisis Jurídico Asistido (`Copiloto Jurídico IA`)

En la barra superior haz clic en **`⚖️ Copiloto Jurídico IA`** (o en el botón **`Ir a Copiloto IA →`**). Verifica en el selector superior que está activo el expediente correcto (por ejemplo **`EXP-2026-001`** o **`EXP-2026-006`**).

> **Prueba rápida de aislamiento entre expedientes (opcional):** haz clic en **`🧪 Probar aislamiento entre expedientes`**. Verás que al consultar datos de otro caso dentro del espacio actual, el Copiloto responde **`NO CONSTA`**, demostrando aislamiento estricto y cero entrenamiento cruzado.

### Proceso P1 — Análisis de la Entrevista Inicial y Detección de Vacíos
1. En la subpestaña **`🎙️ P1 · Entrevista`**:
   - Revisa la transcripción / notas de entrevista a la izquierda.
   - En la caja del prompt superior, haz clic en **`📋 Pegar prompt validado`** (o pega el prompt copiado desde el Orquestador).
   - Haz clic en **`▶ Ejecutar análisis de entrevista`**.
2. Al completar la barra de progreso, revisa la **`📋 Ficha Estructurada y Vacíos Probatorios (P1)`**:
   - Cada dato comprobable incluye su insignia verde de cita (ej. `Recaudo A, pág. 1`). Haz clic en cualquier insignia para abrir el contraste documental.
   - Los datos faltantes se resaltan en rojo con la etiqueta **`NO CONSTA`** (la IA no inventa ni rellena vacíos).

### Proceso P2 — Cronología Ascendente y Resumen Ejecutivo
1. Haz clic en la subpestaña **`⏱️ P2 · Cronología y Resumen`**.
2. Haz clic en **`📋 Pegar prompt validado`** y luego en **`▶ Construir cronología y resumen`**.
3. Revisa los resultados:
   - A la izquierda: **Línea de tiempo ascendente** con cada hecho, su fecha, alertas de **`⚠️ Contradicción / Alerta`** y su insignia verde clicable (`📄 Recaudo X, pág. Y`). Haz clic en cualquier cita para abrir **`🔍 Contraste Documental`** con el texto exacto de la fuente.
   - A la derecha: **Resumen Ejecutivo (≤ 300 palabras)** y listado de contradicciones detectadas.
4. Haz clic en **`⬆ Guardar en 03_Analisis_IA`** para almacenar el reporte de cronología en la subcarpeta `03_Analisis_IA` de la Bóveda Documental.

### Proceso P3 — Revisión Formal de Contratos
1. Haz clic en la subpestaña **`📑 P3 · Revisión Contrato`**.
2. Haz clic en **`📋 Pegar prompt validado`** y luego en **`▶ Ejecutar revisión formal de contrato`**.
3. Revisa la **Tabla de Hallazgos Formales contra Plantilla Institucional**:
   - En **`EXP-2026-001`**: muestra la **Cláusula de Jurisdicción y Fuero Territorial** (`Ausente / Omitida`, severidad `Alta`), la **Discrepancia de Vigencia Salarial y Liquidación** (`Inconsistente`, severidad `Alta`), e identificación incompleta (`NO CONSTA`).
   - En **`EXP-2026-002`** (botón rápido `Ver también contrato EXP-2026-002`): muestra la vigencia invertida (`01/11/2026` a `30/09/2026`), la discrepancia de monto (`USD 45.000 vs USD 54.000`) y la cláusula de jurisdicción omitida.
   - En **`EXP-2026-006`** (Camila Salazar): muestra jurisdicción omitida, revisión de vigencia/prórroga legal y datos faltantes de contraparte.

### Proceso P4 — Redacción Asistida de Borradores DOCX
1. Haz clic en la subpestaña **`✍️ P4 · Borrador DOCX`**.
2. Haz clic en **`📋 Pegar prompt validado`** y luego en **`▶ Generar borrador editable DOCX`**.
3. En el editor de documento institucional:
   - Muestra la estructura completa del escrito (encabezado del Bufete Goodman, tabla de identificación de partes, exposición cronológica con citas `[Recaudo X, pág. Y]` y petitorio).
   - Señala las marcas resaltadas en amarillo **`[VERIFICAR]`**, donde el abogado o paralegal debe confirmar un dato faltante antes de consignar.
   - Puedes editar texto directamente en el papel o aplicar formato (`N`, `K`, `S`), y descargar una copia local con **`⬇ Descargar .DOCX`**.

### Retorno Documental al Expediente (`Copiloto IA → Bóveda Documental`)
1. Dentro de **`✍️ P4 · Borrador DOCX`**, haz clic en **`📦 Devolver a 04_Borradores_Escritos`**.
2. El sistema versiona automáticamente el archivo (por ejemplo `EXP-2026-001_Gomez_P4_BorradorEscrito_v1.docx` o `EXP-2026-006_Salazar_P4_BorradorEscrito_v1.docx`), lo deposita en **`04_Borradores_Escritos`** dentro de la Bóveda Documental y actualiza el Índice Maestro y la lista de verificación de entrega.

---

## Etapa 3 — Control de Plazos, Seguimiento y Entrega Final (`P7`)

### Proceso P7 (Parte A) — Lista de Verificación IA previa a entrega
1. *(Opcional)* En **`⚖️ Copiloto Jurídico IA`**, abre la subpestaña **`☑️ P7 · Verificación IA`**, haz clic en **`📋 Pegar prompt validado`** y luego en **`▶ Ejecutar lista de verificación de entrega`**.
2. Se muestra el control de calidad por carpeta (`01_Admision`, `02_Recaudos_Probatorios`, `03_Analisis_IA`, `04_Borradores_Escritos`) aclarando que el Copiloto no aprueba ni sustituye la firma del abogado.
3. Haz clic en **`Ir a Entrega y Aprobación →`** (o ve directo a **`🔒 Bóveda Documental (E2EE)`**).

### Proceso P7 (Parte B) — Tablero Kanban y Alertas de Plazos (72 horas)
1. En **`🔒 Bóveda Documental (E2EE)`**, abre **`📋 P7 · Tablero Kanban`**:
   - Visualiza las 5 columnas: `Por revisar / Ingreso`, `En trámite / Actuación activa`, `En espera / Observado`, `Listo para abogado` y `Aprobado y firmado`.
   - Arrastra la tarjeta de tu expediente (o usa las flechas `←` / `→`, o el botón **`Mover a «Listo para abogado» →`**) para pasar el caso a **`Listo para abogado`**.
2. Abre la subpestaña **`📅 P7 · Calendario`**:
   - En la parte superior aparece el banner rojo **`🚨 ALERTA PREVENTIVA 72 HORAS ACTIVADA`** para la audiencia próxima de `EXP-2026-001` (y en el calendario mensual aparece marcado en rojo).
   - Haz clic en **`Ver detalle de alerta`** para inspeccionar sede, hora y acción requerida, o en **`+ Nuevo evento`** para programar un nuevo vencimiento.

### Proceso P7 (Parte C) — Consolidación del Paralegal y Aprobación en 2 Clics del Abogado Supervisor
1. Abre la subpestaña **`✅ P7 · Entrega y Aprobación`**.
2. **Como Paralegal (`ACT-01`):**
   - Verifica en el panel izquierdo que el borrador está en **`📄 Borradores retornados a 04_Borradores_Escritos`**.
   - Marca todas las casillas de **`☑️ Lista de Verificación de Entrega`**.
   - Haz clic en **`📤 Marcar «Listo para abogado» y actualizar Kanban`**.
   - *Nota:* Si intentas pulsar **`✅ Aprobar y Firmar`** mientras sigues como Paralegal, el sistema bloqueará la acción (`Acceso bloqueado por rol`) demostrando la separación de funciones.
3. **Como Abogado Supervisor (`ACT-02`):**
   - Haz clic en **`Cambiar a Abogado Supervisor (ACT-02) →`** (o usa el selector **`Perfil:`** en la barra superior y elige **`ACT-02 · Abogado Supervisor (Dr. Caramelo)`**).
   - **Clic 1 (Revisar):** en **`📄 Borradores retornados a 04_Borradores_Escritos`**, haz clic en **`👁️ Revisar borrador`** para inspeccionar la versión final y luego cierra el visor.
   - **Clic 2 (Aprobar y Firmar):** en el panel derecho (**`👨‍⚖️ Revisión y Firma — Abogado Supervisor`**), haz clic en **`✅ Aprobar y Firmar`** (o, si falta algo, escribe una observación y pulsa `↩ Devolver con observaciones`).
4. El expediente queda marcado como **`🏅 EXPEDIENTE APROBADO Y FIRMADO`** con sello digital y su tarjeta en el Tablero Kanban pasa automáticamente a **`Aprobado y firmado`**, cerrando el flujo de valor completo.
