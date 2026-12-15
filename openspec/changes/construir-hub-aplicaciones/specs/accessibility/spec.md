# Spec Delta

## Purpose

Hace que el portal sea operable y comprensible para personas con o sin discapacidad, mediante cumplimiento verificable de WCAG 2.2 AA, navegación por teclado, estructura semántica, adaptación a pantallas estrechas y respeto por las preferencias del usuario.

## ADDED Requirements

### Requirement: Idioma, estructura y navegación semántica
Cada documento SHALL declarar `lang="es-VE"`, ofrecer un enlace «Saltar al contenido» como primer control enfocable, usar las regiones `header`, `nav`, `main` y `footer`, tener un único `h1` por vista con jerarquía de encabezados sin saltos y actualizar `document.title` según la vista activa.

#### Scenario: Estructura de la vista de trabajo
- **WHEN** se inspecciona el árbol de accesibilidad de la selección de perfil, el espacio de trabajo y la supervisión
- **THEN** cada vista tiene `lang="es-VE"`, un solo `h1`, regiones principales identificables, un enlace para saltar al contenido como primer foco y un título de documento que identifica la vista

#### Scenario: Salto al contenido con teclado
- **WHEN** el usuario pulsa Tab al cargar una vista y activa «Saltar al contenido»
- **THEN** el foco se mueve al inicio de la región principal sin recorrer antes la cabecera ni la navegación

### Requirement: Operación completa por teclado y foco visible
Todas las funciones SHALL ser operables con teclado usando Tab, Shift+Tab, Enter, Espacio y las teclas estándar de listas y detalles; el foco SHALL ser siempre visible con un indicador de al menos 3 px y contraste mínimo 3:1, MUST NOT quedar atrapado y SHALL seguir un orden que coincide con la lectura.

#### Scenario: Recorrido completo sin ratón
- **WHEN** una persona recorre selección de perfil, etapas, mapa del proceso, nomenclatura, copia de prompts, checklist, cambio de perfil e impresión usando solo el teclado
- **THEN** puede activar todas las funciones, el foco nunca desaparece, no queda atrapado en ningún componente y el orden de tabulación sigue la lectura de arriba abajo

#### Scenario: Foco visible en todos los controles
- **WHEN** se enfoca con teclado un botón, enlace, casilla, campo, paso de etapa o elemento del mapa del proceso
- **THEN** se muestra un indicador de foco de al menos 3 px con contraste de al menos 3:1 respecto del fondo adyacente, sin que `outline: none` lo suprima

### Requirement: Gestión de foco en la navegación interna
Al cambiar de perfil o de vista, el portal SHALL mover el foco de forma deliberada al `h1` de la nueva vista; al cambiar de etapa SHALL moverlo al encabezado de la etapa, y al saltar desde el mapa del proceso SHALL moverlo al encabezado de la tarjeta destino; SHALL mantenerlo en el control activado cuando la acción no cambie de vista, como copiar un prompt o marcar una casilla.

#### Scenario: Cambio de etapa anuncia y posiciona el foco
- **WHEN** el Asistente Legal activa la etapa 2 o un proceso del mapa
- **THEN** el foco se posiciona en el encabezado de la etapa 2 o en el encabezado de la tarjeta solicitada, y el lector de pantalla anuncia el nuevo contexto sin duplicarlo en una región en vivo

#### Scenario: Acciones que no navegan conservan el foco
- **WHEN** el usuario activa «Copiar prompt» o marca una casilla de la checklist
- **THEN** el foco permanece en el mismo control y no salta al inicio de la página ni a una región de notificación

### Requirement: Contraste, color y estados no dependientes del color
El portal SHALL cumplir WCAG 2.2 AA: contraste mínimo de 4,5:1 para texto normal, 3:1 para texto grande y 3:1 para componentes e indicadores de estado; el estado de procesos, casillas, enlaces, errores y marcas de listo SHALL comunicarse con texto, icono o forma además del color.

#### Scenario: Estados distinguibles sin percibir color
- **WHEN** una vista se convierte a escala de grises o se revisa con simulación de daltonismo
- **THEN** «Pendiente», «Hecho», «Listo para abogado», casillas marcadas y no marcadas, y errores de validación siguen siendo distinguibles por su texto y su símbolo o forma

#### Scenario: Enlaces distinguibles del texto circundante
- **WHEN** un enlace aparece dentro de un párrafo
- **THEN** se distingue del texto por algo más que el color, como subrayado, y mantiene contraste AA

### Requirement: Etiquetas, instrucciones y errores asociados
Todo control SHALL tener una etiqueta visible y un nombre accesible programático; los campos del asistente SHALL usar ayudas e instrucciones asociadas, los errores SHALL describir cómo corregir el valor, marcarse con `aria-invalid` y asociarse al campo mediante `aria-describedby`, y MUST NOT depender de un placeholder como única etiqueta.

#### Scenario: Error de correlativo anunciado con su campo
- **WHEN** el usuario introduce un correlativo inválido y mueve el foco al campo o intenta copiar
- **THEN** el campo tiene nombre accesible, `aria-invalid="true"` y una descripción asociada que explica el rango permitido y cómo corregirlo

#### Scenario: Campos con ayuda persistente
- **WHEN** se enfoca el campo de apellido o versión del asistente
- **THEN** su etiqueta visible permanece y las instrucciones de formato están asociadas programáticamente al campo

### Requirement: Mensajes de estado accesibles y no intrusivos
Las confirmaciones y fallos de copia, los cambios de «Listo para abogado», los errores de validación y los avisos de enlace no configurado SHALL anunciarse mediante regiones en vivo adecuadas (`aria-live="polite"` para estados, `role="alert"` o equivalente solo para errores críticos), sin mover el foco ni bloquear la interacción.

#### Scenario: Confirmación de copia anunciada
- **WHEN** se copia un prompt o un nombre de archivo correctamente
- **THEN** aparece una confirmación visible y se anuncia en una región `aria-live="polite"` sin mover el foco ni abrir un diálogo modal

#### Scenario: Fallo de copia anunciado sin falsa confirmación
- **WHEN** falla la escritura en el portapapeles
- **THEN** la región en vivo anuncia el fallo y la alternativa de copia manual, sin anunciar éxito ni interrumpir otras tareas

### Requirement: Reflujo, zoom y objetivos táctiles
El portal SHALL adaptarse sin desplazamiento horizontal de página a viewports de 320, 360, 768, 1024 y 1280 px CSS; SHALL seguir siendo legible y operable con zoom de texto al 200 % sin pérdida de contenido, y los controles interactivos —botones, casillas, campos, pasos y enlaces de navegación— SHALL tener un área activable de al menos 44 × 44 px CSS.

#### Scenario: Vista estrecha sin desplazamiento horizontal
- **WHEN** se muestran todas las vistas y estados a 320 px de ancho
- **THEN** el contenido se reordena en una columna, los nombres largos de archivo y carpetas se parten dentro de su contenedor y no existe desplazamiento horizontal de la página

#### Scenario: Zoom de texto al 200 %
- **WHEN** se aplica zoom de texto al 200 % en un viewport de 1280 px
- **THEN** ningún texto, botón, mensaje de error o casilla queda cortado ni fuera de alcance, y todas las funciones siguen siendo operables

#### Scenario: Área activable suficiente
- **WHEN** se mide el área activable de los controles interactivos en cualquier viewport
- **THEN** cada botón, casilla, campo, paso de etapa y enlace de navegación alcanza al menos 44 × 44 px CSS, salvo los enlaces en línea dentro de una frase

### Requirement: Movimiento reducido y sin destellos
El portal SHALL respetar `prefers-reduced-motion: reduce`, eliminando o reduciendo a un cambio instantáneo las transiciones y animaciones no esenciales; MUST NOT reproducir contenido en movimiento automático, parpadeos ni destellos, y la información MUST NOT depender de una animación.

#### Scenario: Preferencia de movimiento reducido activa
- **WHEN** el sistema operativo tiene activada la preferencia de movimiento reducido y se navega entre vistas y estados
- **THEN** no hay transiciones de desplazamiento, escalado ni desvanecimiento relevantes y todos los cambios de estado son inmediatos y comprensibles

#### Scenario: Sin contenido parpadeante ni automático
- **WHEN** se recorre cualquier vista y se espera sin interactuar
- **THEN** no se reproduce ningún video, sonido, carrusel, parpadeo ni movimiento automático
