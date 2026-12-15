# Spec Delta

## Purpose

Concentra la entrada al portal y delimita la vista de cada perfil —Cliente, Asistente Legal y Abogado Supervisor— como una vista previa de funciones, sin autenticación ni control real de permisos.

## ADDED Requirements

### Requirement: Selección inicial de perfil
Al abrir o recargar el portal, la primera vista SHALL ser la selección de perfil, sin rol preseleccionado ni recordado; SHALL presentar exactamente tres perfiles —Cliente, Asistente Legal y Abogado Supervisor—, cada uno con título, descripción y un botón explícito para entrar.

#### Scenario: Primera carga muestra solo la selección de perfil
- **WHEN** el usuario abre el portal por primera vez o recarga la página
- **THEN** se muestra la vista de selección con los tres perfiles y ningún espacio de trabajo, y no hay ningún perfil activo

#### Scenario: El perfil no se recuerda entre recargas
- **WHEN** el usuario había entrado a un perfil y recarga la página
- **THEN** vuelve a la selección inicial y no se restauran rol, etapa, progreso ni checklist

#### Scenario: Entrada mediante botón explícito
- **WHEN** el usuario pulsa o activa con teclado una zona de la tarjeta que no es su botón
- **THEN** no se entra al perfil; solo el botón explícito de cada perfil inicia la vista correspondiente

### Requirement: Perfil Cliente con acción única
La vista del Cliente SHALL ser minimalista y ofrecer una única acción principal, «Iniciar Solicitud de Consulta Legal», que abre en pestaña nueva el formulario público cifrado configurado para la admisión (P5); SHALL explicar que el comprobante lo entrega CryptPad y MUST NOT mostrar módulos de trabajo, prompts, checklist ni datos de otros perfiles.

#### Scenario: El Cliente inicia su solicitud
- **WHEN** el Cliente activa «Iniciar Solicitud de Consulta Legal» con el enlace del formulario configurado y válido
- **THEN** se abre el formulario público en una pestaña nueva y la vista del portal permanece abierta y sin cambios

#### Scenario: Vista minimalista sin funciones internas
- **WHEN** se muestra la vista del Cliente
- **THEN** solo contiene la acción principal, el texto de apoyo sobre el formulario seguro, el aviso de que el comprobante se obtiene en CryptPad, los avisos permanentes y el control para cambiar de perfil; no muestra procesos, prompts, nomenclatura, checklist, progreso ni enlaces de supervisión

#### Scenario: Formulario no disponible
- **WHEN** el enlace del formulario está vacío o no supera la validación de `tool-links`
- **THEN** la acción principal se muestra deshabilitada con «Pendiente de configuración» y su motivo accesible, no navega y la vista del Cliente sigue renderizada

### Requirement: Espacio de trabajo del Asistente Legal
El perfil Asistente Legal SHALL acceder a un espacio de trabajo con las tres etapas, los siete procesos, el asistente de nomenclatura, los cinco prompts, los accesos a CryptPad y Prudencia.ai y la lista de verificación de entrega; este espacio se rige por `process-guidance`, `case-naming`, `prompt-library`, `tool-links` y `delivery-readiness`.

#### Scenario: Entrada inicial del Asistente Legal
- **WHEN** el usuario elige Asistente Legal y activa «Entrar al espacio de trabajo» por primera vez en la sesión
- **THEN** se muestra el espacio de trabajo con la etapa «Admisión y Expediente» activa, el mapa con los siete procesos y los controles propios del perfil

#### Scenario: El Asistente Legal no ve la aprobación local
- **WHEN** se revisan las acciones disponibles en el espacio de trabajo
- **THEN** no existe un botón para aprobar el expediente ni para firmar; la única marca de cierre es «Listo para abogado», definida en `delivery-readiness`

### Requirement: Vista ejecutiva del Abogado Supervisor
La vista del Abogado Supervisor SHALL ser de solo supervisión y ofrecer únicamente tres accesos directos en CryptPad: Tablero Kanban de Estados, Calendario de Plazos y carpeta 04_Borradores_Escritos; MUST NOT incluir prompts, nomenclatura, checklist, edición local, aprobación local ni notificaciones.

#### Scenario: Composición de la vista de supervisión
- **WHEN** el usuario elige Abogado Supervisor y activa «Revisar expedientes»
- **THEN** la vista muestra exactamente tres tarjetas de acceso —Tablero Kanban, Calendario de Plazos y carpeta 04_Borradores_Escritos—, cada una con insignia de CryptPad, más el aviso de supervisión y el control para cambiar de perfil

#### Scenario: Sin aprobación ni edición en el portal
- **WHEN** el Abogado Supervisor revisa su vista
- **THEN** no existen acciones para aprobar, rechazar, comentar, editar, copiar prompts, generar nombres ni marcar checklist; un aviso indica que la revisión y aprobación se realizan en CryptPad y Prudencia.ai

#### Scenario: Un enlace de supervisión no configurado
- **WHEN** una de las tres claves de CryptPad es inválida o está vacía
- **THEN** solo la tarjeta dependiente de esa clave se deshabilita con «Pendiente de configuración» y las otras dos siguen disponibles

### Requirement: Cambio de perfil y alcance de la vista previa
Toda vista posterior a la selección SHALL ofrecer un control «Cambiar de perfil» que vuelva a la selección; el perfil es una vista previa sin autenticación, ningún perfil SHALL mostrar datos o estado de otro y los permisos reales quedan en CryptPad y Prudencia.ai.

#### Scenario: Cambiar de perfil oculta el estado del perfil anterior
- **WHEN** el Asistente Legal marcó procesos y luego cambia a la vista del Abogado Supervisor
- **THEN** la vista del Abogado no muestra progreso, checklist, nombres generados, código de caso ni prompts del Asistente Legal

#### Scenario: Volver al mismo perfil conserva solo su estado de sesión
- **WHEN** el usuario cambia de perfil y vuelve al mismo perfil dentro de la misma sesión de pestaña
- **THEN** se restauran su etapa activa, su progreso en memoria, su checklist y los valores del asistente de nomenclatura de ese perfil, sin haberse persistido en el navegador

#### Scenario: Ruta directa sin perfil activo
- **WHEN** se intenta abrir directamente una ruta interna de un perfil sin haberlo seleccionado, o con otro perfil activo
- **THEN** el portal muestra la selección de perfil y no expone la vista solicitada
