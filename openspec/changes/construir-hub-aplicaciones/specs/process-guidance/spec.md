# Spec Delta

## Purpose

Organiza el trabajo del Asistente Legal en tres etapas y siete procesos para que siempre sepa qué hacer, con qué herramienta y en qué orden, sin duplicar las funciones de CryptPad ni de Prudencia.ai.

## ADDED Requirements

### Requirement: Tres etapas lineales
El espacio de trabajo SHALL organizar la guía en tres etapas en este orden: 1) Admisión y Expediente, 2) Análisis Jurídico IA y 3) Control y Entrega; el usuario SHALL poder activar cualquier etapa en cualquier momento, sin bloqueos ni requisitos previos.

#### Scenario: Navegación libre entre las tres etapas
- **WHEN** el Asistente Legal activa cada uno de los tres pasos del indicador de etapas
- **THEN** se muestra el panel correspondiente sin recargar la página, el paso activo se marca visual y programáticamente, y ninguna etapa está deshabilitada por falta de progreso

#### Scenario: Etapa inicial y retorno en la sesión
- **WHEN** el Asistente Legal entra por primera vez o vuelve a su perfil después de estar en la etapa 3
- **THEN** en la primera entrada se muestra «Admisión y Expediente» y, al volver dentro de la misma sesión, se restaura la última etapa activa

### Requirement: Siete procesos exactos y agrupados
El espacio de trabajo SHALL mostrar exactamente siete tarjetas de proceso, una por cada proceso del SRS, agrupadas así: etapa 1, P5 y P6; etapa 2, P1, P2, P3 y P4; etapa 3, P7; cada proceso SHALL aparecer una sola vez como tarjeta y MUST NOT añadirse procesos, tarjetas ni pasos ficticios.

#### Scenario: Inventario y distribución de tarjetas
- **WHEN** se recorren las tres etapas y se cuentan las tarjetas de proceso
- **THEN** hay exactamente siete tarjetas únicas, distribuidas en 2 tarjetas en la etapa 1, 4 en la etapa 2 y 1 en la etapa 3, correspondientes a P5 y P6; P1, P2, P3 y P4; y P7

#### Scenario: Sin procesos duplicados ni acciones convertidas en procesos
- **WHEN** se revisa el catálogo de procesos y el mapa del proceso
- **THEN** cada proceso tiene exactamente una tarjeta y una entrada en el mapa, y acciones como generar nombres, copiar prompts, abrir el Kanban o imprimir la checklist no se presentan como procesos adicionales

### Requirement: Mapa del proceso siempre disponible
El espacio de trabajo SHALL ofrecer un mapa del proceso con los siete procesos agrupados por etapa y su estado de sesión; SHALL estar disponible en todas las etapas, indicar la etapa actual y, al activar un proceso, llevar a su etapa y enfocar su tarjeta.

#### Scenario: Contenido del mapa en cualquier etapa
- **WHEN** el Asistente Legal está en cualquiera de las tres etapas
- **THEN** el mapa del proceso lista los siete procesos agrupados por etapa, con el estado visible de cada uno y la etapa actual señalada

#### Scenario: Salto accesible desde el mapa
- **WHEN** el Asistente Legal activa «Revisión formal de contratos» en el mapa estando en la etapa 1
- **THEN** se activa la etapa 2 y el foco se mueve al encabezado de la tarjeta de ese proceso, sin recargar la página

### Requirement: Tarjetas P1 a P4 con doble acción
Cada tarjeta de P1–P4 SHALL mostrar la insignia de Prudencia.ai, una acción «Copiar prompt», una acción «Abrir espacio en Prudencia.ai» y una referencia visible a qué verificar; la apertura se rige por `tool-links` y el copiado por `prompt-library`.

#### Scenario: Composición de las cuatro tarjetas de análisis
- **WHEN** se muestra la etapa «Análisis Jurídico IA»
- **THEN** hay cuatro tarjetas —análisis de la entrevista inicial, cronología y resumen, revisión formal de contratos y redacción asistida de borradores—, cada una con insignia de Prudencia.ai, las dos acciones citadas y su referencia de verificación

#### Scenario: Correspondencia entre tarjeta y prompt
- **WHEN** el Asistente Legal activa «Copiar prompt» en la tarjeta de revisión formal de contratos
- **THEN** se copia el prompt de P3 y no el de otro proceso

#### Scenario: Referencia de verificación consultable
- **WHEN** el Asistente Legal despliega «Qué verificar» en una tarjeta de P1–P4
- **THEN** se muestran los puntos de verificación de esa plantilla sin salir de la etapa ni perder el estado de la tarjeta

### Requirement: Tarjeta P5 de admisión
La tarjeta P5 SHALL mostrar la insignia de CryptPad y la acción «Abrir formulario de admisión», que lleva al formulario cifrado configurado; SHALL explicar que registra la solicitud y el consentimiento del cliente y que allí se consolida el código del caso.

#### Scenario: Composición de la tarjeta de admisión
- **WHEN** se muestra la etapa «Admisión y Expediente»
- **THEN** la tarjeta de admisión presenta la insignia de CryptPad, la acción «Abrir formulario de admisión» y el texto que explica su finalidad y que el registro oficial del código ocurre en CryptPad

### Requirement: Tarjeta P6 de expediente
La tarjeta P6 SHALL mostrar la insignia de CryptPad y las acciones «Abrir carpeta del expediente» y «Abrir Índice Maestro»; SHALL listar como referencia no editable las cinco subcarpetas estándar: `01_Admision`, `02_Recaudos_Probatorios`, `03_Analisis_IA`, `04_Borradores_Escritos` y `05_Plantillas_Institucionales`.

#### Scenario: Composición de la tarjeta de gestión documental
- **WHEN** se muestra la etapa «Admisión y Expediente»
- **THEN** la tarjeta de gestión documental muestra la insignia de CryptPad, las acciones para abrir la carpeta y el Índice Maestro, y las cinco subcarpetas estándar con sus nombres literales

#### Scenario: La lista de carpetas es solo referencia
- **WHEN** el usuario interactúa con la lista de subcarpetas
- **THEN** no se abre un explorador de archivos ni existen controles para crear, renombrar, mover, subir o eliminar carpetas o documentos desde el portal

### Requirement: Tarjeta P7 de control y entrega
La tarjeta P7 SHALL mostrar las insignias de CryptPad y Prudencia.ai y acciones para abrir el Tablero Kanban, abrir el Calendario de plazos, abrir la carpeta 04_Borradores_Escritos, copiar el prompt de lista de verificación y abrir Prudencia.ai; SHALL indicar que las alertas preventivas de 72 horas se revisan en el Calendario de CryptPad.

#### Scenario: Composición de la tarjeta de cierre
- **WHEN** se muestra la etapa «Control y Entrega»
- **THEN** la tarjeta de P7 presenta ambas insignias y las cinco acciones citadas, y su texto asocia el seguimiento de plazos y alertas de 72 horas al Calendario de CryptPad

#### Scenario: Las alertas no se calculan en el portal
- **WHEN** el Asistente Legal revisa la tarjeta P7
- **THEN** no existe un calendario, contador de plazos ni cálculo de alertas propio del portal; solo la acción que abre el Calendario configurado en CryptPad

### Requirement: Tarjeta P4 y retorno al expediente
La tarjeta P4 SHALL indicar que el borrador DOCX exportado desde Prudencia.ai debe guardarse en la carpeta `04_Borradores_Escritos` de CryptPad, como paso de retorno al expediente antes de la etapa «Control y Entrega».

#### Scenario: Recordatorio de retorno tras el borrador
- **WHEN** se muestra la tarjeta de redacción asistida de borradores
- **THEN** incluye una instrucción visible que nombra `04_Borradores_Escritos` como destino del DOCX exportado y no ofrece carga, transferencia ni edición automática de archivos

### Requirement: Progreso de procesos en sesión
Cada tarjeta de P1–P6 SHALL permitir marcar y desmarcar el proceso como «Hecho» en la sesión; todas SHALL iniciar «Pendiente»; el estado, el mapa del proceso y los contadores de etapa SHALL actualizarse al instante y MUST NOT sincronizarse con las herramientas externas.

#### Scenario: Marcar y desmarcar un proceso
- **WHEN** el Asistente Legal marca P2 como hecho
- **THEN** la píldora de P2 cambia a «Hecho» con icono y texto, el mapa del proceso refleja el cambio y el contador de la etapa 2 pasa de «0 de 4» a «1 de 4»; al desmarcarlo todo revierte

#### Scenario: Estado inicial pendiente
- **WHEN** el Asistente Legal entra por primera vez a su espacio de trabajo en la sesión
- **THEN** P1–P6 aparecen como «Pendiente» y los contadores de etapa muestran cero procesos hechos

#### Scenario: El avance es manual y no se sincroniza
- **WHEN** el Asistente Legal marca o desmarca un proceso
- **THEN** no se envía ninguna petición de red ni se modifica CryptPad o Prudencia.ai, y un texto visible indica que el avance es manual y solo vive en la sesión

### Requirement: Contexto de caso de trabajo mínimo
La cabecera del espacio de trabajo SHALL mostrar como «Caso de trabajo» únicamente el código generado por el asistente de nomenclatura en la sesión; si no existe, SHALL mostrar «Sin código de caso» y una acción «Generar código de caso» que lleve al asistente en la etapa 1; MUST NOT solicitar ni mostrar partes, materias, montos, fechas ni otros datos del expediente.

#### Scenario: Espacio sin código generado
- **WHEN** el Asistente Legal entra por primera vez al espacio de trabajo
- **THEN** la cabecera muestra «Sin código de caso» y la acción «Generar código de caso»; al activarla se abre la etapa 1 y el foco se posiciona en el asistente de nomenclatura

#### Scenario: Actualización al generar el código
- **WHEN** el asistente de nomenclatura produce un código válido
- **THEN** la cabecera muestra ese código como «Caso de trabajo» sin pedir ni mostrar ningún otro dato del expediente

### Requirement: Guía no bloqueante y sin lógica de negocio
El portal SHALL limitarse a orientar y enlazar; MUST NOT calcular alertas, crear carpetas, editar documentos, ejecutar IA, generar reportes oficiales, aprobar borradores ni habilitar etapas según el progreso. La guía SHALL ser informativa y no bloqueante.

#### Scenario: Todo disponible aunque no haya progreso
- **WHEN** ningún proceso está marcado como hecho y la checklist está vacía
- **THEN** las tres etapas, las siete tarjetas, los cinco prompts, el asistente de nomenclatura y la checklist siguen siendo accesibles

#### Scenario: Sin funciones clonadas de las herramientas
- **WHEN** se inspecciona el espacio de trabajo completo
- **THEN** no existe un tablero Kanban, una cuadrícula de calendario, un explorador de carpetas, un editor de documentos, un chat, un formulario de carga ni un visor de archivos propios del portal
