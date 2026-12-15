# Spec Delta

## Purpose

Gestiona los accesos salientes del hub hacia CryptPad y Prudencia.ai desde una configuración única y validada, sin incrustar las herramientas, inspeccionarlas ni anteponer datos del expediente.

## ADDED Requirements

### Requirement: Configuración única de destinos
Todas las direcciones externas SHALL definirse en un único archivo de configuración cargado antes de la aplicación, con siete claves: `formulario`, `carpeta`, `indice`, `kanban`, `calendario`, `borradores` y `prudencia`; ningún archivo de la aplicación SHALL contener otra URL de destino y la interfaz MUST NOT ofrecer edición de esa configuración.

#### Scenario: Cambiar un destino sin tocar el código
- **WHEN** se reemplaza una clave de la configuración por otra URL HTTPS válida y se recarga el portal
- **THEN** las acciones dependientes de esa clave abren el nuevo destino sin modificar HTML, CSS ni JavaScript de la aplicación

#### Scenario: Todas las acciones externas consumen la configuración
- **WHEN** se revisan las acciones externas de las vistas de Cliente, Asistente Legal y Abogado Supervisor
- **THEN** cada una obtiene su destino de una de las siete claves y no existe una URL de herramienta escrita directamente en el marcado o en la lógica

### Requirement: Validación de destinos HTTPS
El portal SHALL aceptar como destino solo una URL absoluta HTTPS con host válido y sin usuario ni contraseña embebidos; SHALL rechazar esquemas distintos de `https`, URL relativas, valores vacíos, no textuales, mal formados o con credenciales, evaluando cada clave de forma independiente.

#### Scenario: Destino HTTPS válido
- **WHEN** una clave contiene una URL absoluta `https://` bien formada, con host y sin credenciales
- **THEN** las acciones que dependen de esa clave se habilitan y usan la URL recortada de espacios exteriores

#### Scenario: Rechazo de destinos inseguros o inválidos
- **WHEN** una clave contiene `http://`, `javascript:`, `data:`, una ruta relativa, texto no parseable como URL o una URL con `usuario:contraseña@`
- **THEN** esa clave se trata como no disponible, no se navega a ella y las demás claves válidas conservan su comportamiento

#### Scenario: Configuración ausente o vacía
- **WHEN** el archivo de configuración falta, está vacío o no define el objeto esperado
- **THEN** todas las acciones hacia herramientas se muestran no disponibles, la página se renderiza sin errores no controlados y el asistente de nomenclatura, los prompts y la checklist siguen operativos

### Requirement: Apertura segura en pestaña nueva
Activar una acción disponible SHALL abrir exactamente el destino configurado en una pestaña o ventana nueva, sin cerrar ni recargar el portal ni modificar su estado, con aislamiento de la página de origen: la nueva pestaña MUST NOT recibir acceso a `window.opener` ni la cabecera `Referer` del portal.

#### Scenario: Apertura en pestaña nueva sin perder el estado
- **WHEN** el Asistente Legal marcó procesos y activa una acción disponible de Prudencia.ai
- **THEN** se abre una pestaña nueva con el destino configurado y la pestaña del portal permanece en la misma etapa, con el mismo progreso y la misma checklist

#### Scenario: Aislamiento de la página de origen
- **WHEN** se inspecciona la pestaña abierta desde cualquier acción externa
- **THEN** la nueva pestaña no tiene referencia a la ventana del portal y la petición al destino no incluye la URL del portal como `Referer`

### Requirement: Sin datos añadidos al destino
El portal SHALL usar la URL configurada tal cual, salvo recortar espacios exteriores, y MUST NOT añadir, modificar ni interpolar parámetros, rutas, fragmentos o datos del caso —código, apellido, nombre de archivo, progreso o checklist— en el destino.

#### Scenario: Destino intacto después de generar datos locales
- **WHEN** el Asistente Legal genera un código, un nombre de archivo y marca la checklist, y luego activa una acción de Prudencia.ai o CryptPad
- **THEN** la URL abierta es exactamente la configurada y no contiene el código, el apellido, el nombre de archivo, el progreso ni el estado de la checklist

#### Scenario: Los campos del usuario no alteran destinos
- **WHEN** el usuario escribe texto o una URL en el apellido o en cualquier campo del asistente de nomenclatura
- **THEN** ninguna acción externa cambia su destino ni se crea un nuevo enlace hacia un valor introducido por el usuario

### Requirement: Sin incrustación, rastreo previo ni comprobación remota
El portal MUST NOT incrustar los destinos mediante `iframe`, `object`, `embed` o formularios; MUST NOT solicitar ni precargar sus URL con `fetch`, XHR, `sendBeacon`, `preconnect`, `prefetch` o `dns-prefetch`; y MUST NOT comprobar su disponibilidad. Un destino solo se solicita cuando el usuario activa una acción.

#### Scenario: Herramientas no incrustadas
- **WHEN** se inspecciona el DOM de todas las vistas
- **THEN** no existe ningún `iframe`, `object` ni `embed` apuntando a CryptPad o Prudencia.ai, ni formularios cuyo destino sea una herramienta externa

#### Scenario: Sin tráfico hacia las herramientas antes de activar una acción
- **WHEN** se carga y recorre el portal sin activar acciones externas
- **THEN** no se realiza ninguna petición de red hacia los orígenes de CryptPad o Prudencia.ai, ni existen etiquetas de precarga o preconexión hacia ellos

#### Scenario: La disponibilidad remota no se simula
- **WHEN** el destino configurado está caído o tarda en responder
- **THEN** el portal no muestra un estado de disponibilidad remota ni bloquea sus funciones locales; la única condición que evalúa es la validez de la configuración

### Requirement: Estado de enlace no configurado
Cuando una clave no supere la validación, las acciones que dependen de ella SHALL mostrarse deshabilitadas con el texto visible «Pendiente de configuración», exponer programáticamente su estado y su motivo, y no intentar navegar; las demás acciones y funciones locales seguirán operativas.

#### Scenario: Acción deshabilitada con motivo
- **WHEN** la clave `calendario` está vacía o es inválida
- **THEN** la acción «Abrir Calendario de plazos» aparece deshabilitada con «Pendiente de configuración», expone su estado y motivo al foco y no abre ninguna pestaña al pulsarla o activarla con teclado

#### Scenario: Independencia entre acciones y funciones locales
- **WHEN** la clave `prudencia` no es válida
- **THEN** las acciones para abrir Prudencia.ai se deshabilitan, pero copiar sus prompts, generar nombres, marcar procesos y usar la checklist siguen funcionando, y las acciones de CryptPad con configuración válida siguen disponibles

### Requirement: Indicación de destino y pestaña nueva
Toda acción externa disponible SHALL identificar la herramienta de destino —«CryptPad» o «Prudencia.ai»— y comunicar, en su nombre accesible o texto asociado, que la apertura se realiza en una pestaña nueva.

#### Scenario: Anuncio comprensible para tecnología de asistencia
- **WHEN** un lector de pantalla enfoca una acción disponible como «Abrir Tablero Kanban»
- **THEN** el nombre accesible o la descripción asociada indica que abre CryptPad en una pestaña nueva, sin depender únicamente de un icono externo
