# Spec Delta

## Purpose

Define la identidad visual, el lenguaje y los componentes uniformes de la Suite Integrada Max Software para que el portal se perciba como un solo producto profesional, coherente con la marca y con el dominio jurídico.

## ADDED Requirements

### Requirement: Marca y nombre del producto
Toda vista del portal SHALL mostrar el logotipo geométrico de Max Software y el nombre visible «Suite Integrada Max Software — Espacio del Paralegal»; el logotipo SHALL proceder de un activo local y, cuando no esté acompañado del nombre visible, SHALL exponer una alternativa textual accesible.

#### Scenario: Identidad visible desde la primera vista
- **WHEN** el usuario abre el portal por primera vez
- **THEN** la cabecera muestra el logotipo local de Max Software y el nombre completo «Suite Integrada Max Software — Espacio del Paralegal» sin depender de recursos remotos

#### Scenario: Logotipo con texto alternativo cuando aporta información
- **WHEN** el logotipo se muestra como elemento informativo sin el nombre visible adyacente
- **THEN** expone un nombre accesible que identifica a Max Software; si el nombre visible está adyacente, el logotipo se marca como decorativo

### Requirement: Paleta corporativa accesible
La interfaz SHALL usar la paleta corporativa con ámbar `#D97706`, marrón oscuro `#3E2723`, crema `#FAF8F5` y blanco `#FFFFFF`, más los tonos de apoyo y semánticos definidos en el diseño; los colores de marca SHALL emplearse solo en combinaciones que cumplan el contraste exigido por la capacidad `accessibility`.

#### Scenario: Fondo, superficies y texto base
- **WHEN** se renderiza cualquier vista
- **THEN** el fondo general es crema `#FAF8F5`, las tarjetas son blancas `#FFFFFF` y el texto principal es marrón `#3E2723` o un tono que cumpla contraste AA

#### Scenario: Ámbar no usado como texto normal de bajo contraste
- **WHEN** un texto de tamaño normal se muestra sobre blanco o crema
- **THEN** no se renderiza en ámbar `#D97706`; se usa marrón, ámbar oscuro u otro tono que alcance al menos 4,5:1

### Requirement: Tipografía local y jerarquía legible
El portal SHALL usar una tipografía sans-serif local o del sistema, con tamaño base mínimo de 16 px e interlineado mínimo de 1,5; la jerarquía de títulos, cuerpo y etiquetas SHALL ser uniforme en todas las vistas y MUST NOT depender de fuentes remotas.

#### Scenario: Texto base legible sin fuentes externas
- **WHEN** se inspecciona cualquier vista con las fuentes del sistema disponibles
- **THEN** el texto base se renderiza con sans-serif a 16 px o más e interlineado de al menos 1,5, y no existe ninguna petición a fuentes remotas

#### Scenario: Jerarquía consistente entre vistas
- **WHEN** se comparan la selección de perfil, el espacio de trabajo y la supervisión
- **THEN** los títulos, subtítulos, texto de cuerpo y etiquetas usan la misma escala tipográfica y pesos definidos en el diseño

### Requirement: Tarjetas de proceso uniformes
Las siete tarjetas de proceso SHALL compartir una misma anatomía visual y de interacción: icono, título, descripción, estado con icono y texto, insignia de herramienta y acciones; las diferencias entre tarjetas solo podrán ser de contenido y número de acciones.

#### Scenario: Misma estructura en procesos de etapas distintas
- **WHEN** se comparan las tarjetas de P1 y P7 en el espacio de trabajo
- **THEN** ambas presentan el mismo orden de bloques, tratamiento tipográfico, estilo de píldora de estado, estilo de insignia de herramienta y foco visible

#### Scenario: Siete tarjetas construidas con el mismo componente
- **WHEN** se recorren las tres etapas del espacio de trabajo
- **THEN** las siete tarjetas de proceso comparten la misma estructura y ninguno de los procesos usa una tarjeta con anatomía distinta

### Requirement: Lenguaje natural sin códigos técnicos del SRS
Los textos visibles, nombres accesibles y títulos de página MUST usar español jurídico natural y MUST NOT mostrar identificadores técnicos del SRS (`RF-*`, `RNF-*`, `ACT-*`); los códigos `P1`–`P7` solo se admiten en el asistente de nomenclatura y en los nombres de archivo generados.

#### Scenario: Recorrido completo sin identificadores técnicos
- **WHEN** se revisan todos los textos visibles y nombres accesibles de las vistas del portal
- **THEN** no aparece ningún identificador con prefijos `RF-`, `RNF-` o `ACT-`, y las acciones se nombran con verbos y lenguaje del dominio jurídico

#### Scenario: Códigos de proceso solo donde exige la nomenclatura
- **WHEN** se revisan botones, menús, títulos y etiquetas fuera del asistente de nomenclatura
- **THEN** los códigos `P1`–`P7` no se usan como etiqueta visible; dentro del asistente aparecen en las opciones de proceso y en el nombre de archivo generado

### Requirement: Aviso permanente de alcance demostrativo
Todas las vistas SHALL mostrar de forma persistente, visible y no descartable el aviso «Vista demostrativa · El portal no almacena datos de expedientes»; las vistas de trabajo y supervisión SHALL mostrar además «Vista previa de perfil. Los permisos reales se aplican en CryptPad y Prudencia.ai».

#### Scenario: Aviso presente en todas las vistas y tamaños
- **WHEN** se visita cualquiera de las vistas en un viewport de 1280 px o de 320 px
- **THEN** el aviso de alcance demostrativo está visible sin abrir menús ni aceptar diálogos, y no existe control para ocultarlo

#### Scenario: Aviso de vista previa en trabajo y supervisión
- **WHEN** el Asistente Legal o el Abogado Supervisor accede a su vista
- **THEN** se muestra el texto de vista previa de perfil y que los permisos reales se aplican en CryptPad y Prudencia.ai

### Requirement: Lema de responsabilidad profesional
La selección de perfil, el espacio de trabajo, la supervisión y la hoja imprimible de control de calidad SHALL mostrar el lema «La IA propone; el paralegal verifica; el abogado firma.».

#### Scenario: Lema visible en vistas operativas y en impresión
- **WHEN** se muestra la selección de perfil, el espacio de trabajo o la supervisión, o se imprime la hoja de control de calidad
- **THEN** el lema aparece literalmente y es legible sin depender de interacción

### Requirement: Nombres de herramientas y tono
Las etiquetas visibles SHALL usar los nombres «CryptPad» y «Prudencia.ai», verbos de acción concretos y español de Venezuela; MUST NOT mostrar el dominio inexistente `prudencia.ia` ni términos técnicos de implementación como `config.js`, `JSON` o `API` dirigidos al usuario final.

#### Scenario: Nombres visibles correctos
- **WHEN** se revisan tarjetas, insignias, avisos y mensajes de error
- **THEN** las herramientas aparecen como «CryptPad» y «Prudencia.ai», y no aparece la cadena `prudencia.ia` ni jerga de implementación en la interfaz

#### Scenario: Mensajes de error orientados a la solución
- **WHEN** el usuario provoca un error de validación o un enlace no disponible
- **THEN** el mensaje explica en lenguaje natural qué ocurre y cómo continuar, sin mostrar trazas, nombres de archivo internos ni códigos de excepción
