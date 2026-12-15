# Spec Delta

## Purpose

Cierra el flujo del Asistente Legal con una verificación manual de calidad de tres puntos, una marca de «Listo para abogado» coherente con el estado de P7 y una hoja imprimible que no sustituye la aprobación del abogado ni el reporte oficial.

## ADDED Requirements

### Requirement: Checklist de calidad de tres puntos
La etapa «Control y Entrega» del Asistente Legal SHALL mostrar una sección «Control de calidad de entrega» con exactamente tres casillas obligatorias, inicialmente desmarcadas: 1) «Citas verificadas contra los recaudos originales», 2) «Formato DOCX/PDF preservado» y 3) «Archivo registrado en el Índice Maestro»; la sección MUST NOT estar disponible para el Cliente ni para el Abogado Supervisor.

#### Scenario: Composición de la checklist
- **WHEN** el Asistente Legal abre la etapa «Control y Entrega» por primera vez en la sesión
- **THEN** ve exactamente las tres casillas con sus textos literales, todas desmarcadas, y el control para marcar el caso como listo está deshabilitado

#### Scenario: La checklist no aparece en otros perfiles
- **WHEN** se revisan las vistas del Cliente y del Abogado Supervisor
- **THEN** ninguna de las dos muestra la checklist, sus casillas ni el control «Marcar como listo para abogado»

### Requirement: Verificación manual sin automatismo
El portal SHALL tratar las casillas como declaraciones manuales del Asistente Legal; MUST NOT marcarlas automáticamente, comprobar documentos, calcular su cumplimiento ni inferir que el expediente está listo a partir del progreso de P1–P6.

#### Scenario: El progreso de procesos no marca la checklist
- **WHEN** el Asistente Legal marca P1–P6 como hechos
- **THEN** las tres casillas de la checklist permanecen desmarcadas y el control «Marcar como listo para abogado» sigue deshabilitado

#### Scenario: Casillas editables solo por acción del usuario
- **WHEN** el usuario no interactúa con una casilla
- **THEN** su estado no cambia por temporizadores, recargas, cambios de etapa ni cambios de perfil

### Requirement: Habilitación de «Listo para abogado»
El control «Marcar como listo para abogado» SHALL permanecer deshabilitado hasta que las tres casillas estén marcadas y SHALL mostrar la razón de esa condición; al activarse con las tres casillas marcadas, la sesión SHALL registrar el caso como «Listo para abogado» y el estado de P7 SHALL reflejarlo en la tarjeta, el mapa del proceso y el contador de la etapa 3.

#### Scenario: Habilitación solo con las tres casillas
- **WHEN** el Asistente Legal marca únicamente dos de las tres casillas
- **THEN** el control sigue deshabilitado y se explica que faltan verificaciones por confirmar

#### Scenario: Marca exitosa de listo para abogado
- **WHEN** el Asistente Legal marca las tres casillas y activa «Marcar como listo para abogado»
- **THEN** P7 pasa a «Listo para abogado» con texto e icono, el mapa del proceso y el contador de la etapa 3 lo reflejan, y se anuncia el cambio en una región `aria-live`

### Requirement: Revocación de la marca de listo
La marca «Listo para abogado» SHALL revocarse automáticamente si se desmarca cualquiera de las tres casillas o si el usuario activa «Revocar marca»; tras la revocación, P7 SHALL volver a «Pendiente» y el control de marcado SHALL quedar deshabilitado mientras no estén las tres casillas marcadas.

#### Scenario: Desmarcar una casilla revoca la marca
- **WHEN** el caso está «Listo para abogado» y el Asistente Legal desmarca «Formato DOCX/PDF preservado»
- **THEN** la marca se revoca, P7 vuelve a «Pendiente» y el botón de marcar queda deshabilitado hasta volver a completar las tres casillas

#### Scenario: Revocación explícita conserva las casillas
- **WHEN** el caso está «Listo para abogado» y el Asistente Legal activa «Revocar marca»
- **THEN** P7 vuelve a «Pendiente», las tres casillas permanecen marcadas y el control «Marcar como listo para abogado» queda nuevamente habilitado

### Requirement: Alcance informativo de la marca
La interfaz SHALL explicar que «Listo para abogado» es una marca de control de la sesión y que la entrega, el cambio de estado oficial y la aprobación se realizan en CryptPad y Prudencia.ai; activar la marca MUST NOT enviar notificaciones, escribir en herramientas externas ni registrar fecha de aprobación.

#### Scenario: La marca no entrega ni notifica
- **WHEN** el Asistente Legal marca el caso como listo para abogado
- **THEN** no se envía ninguna petición de red, no se modifica el Kanban ni otro artefacto de CryptPad, no se notifica al abogado y el texto visible aclara que la aprobación ocurre fuera del portal

### Requirement: Impresión de la hoja de control de calidad
La checklist SHALL ofrecer «Imprimir checklist», que abre la impresión del navegador con una hoja de una página A4 vertical, sin menús, botones ni controles interactivos y legible en blanco y negro, con la marca, el título «Control de calidad de entrega», el código de caso o «Sin código de caso», las tres casillas con su estado escrito, el estado de listo, el lema, el aviso de alcance y la nota de no sustitución.

#### Scenario: Contenido y formato de la hoja impresa
- **WHEN** el Asistente Legal activa «Imprimir checklist» con dos casillas marcadas y sin la marca de listo
- **THEN** la vista previa de impresión muestra una sola página A4 con los datos indicados, las casillas marcadas y no marcadas diferenciadas por texto además de símbolo, el estado «Pendiente» y sin controles de la interfaz

#### Scenario: Impresión con el caso listo
- **WHEN** se imprime la checklist con las tres casillas marcadas y el caso «Listo para abogado»
- **THEN** la hoja muestra las tres casillas marcadas y el estado «Listo para abogado», e incluye la nota de que no sustituye el reporte oficial ni la aprobación del abogado supervisor

#### Scenario: Cancelar la impresión no altera el estado
- **WHEN** el Asistente Legal abre la impresión y cancela el diálogo
- **THEN** la casilla activa, el foco y el estado de la checklist permanecen iguales a como estaban antes de imprimir
