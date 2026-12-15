# Spec Delta

## Purpose

Asegura que el hub pueda abrirse con doble clic desde una carpeta local o publicarse en cualquier alojamiento estático y en una subruta, sin backend, sin paso de compilación obligatorio y sin dependencias externas críticas.

## ADDED Requirements

### Requirement: Aplicación estática sin servidor obligatorio
El portal entregado SHALL ejecutarse como un conjunto de activos estáticos —HTML, CSS, JavaScript, configuración, contenido y recursos locales— sin backend, sin base de datos, sin funciones serverless, sin variables de entorno y sin paso de compilación obligatorio para ejecutarse.

#### Scenario: Arranque sin servidor de aplicaciones
- **WHEN** se copia la carpeta `portal/` a un equipo sin servidor web y se abre `index.html`
- **THEN** el portal carga y muestra la selección de perfil sin ejecutar `npm install`, ningún build ni ningún proceso de servidor

#### Scenario: Dependencias autocontenidas
- **WHEN** se revisan los archivos entregados y las etiquetas de recursos de `index.html`
- **THEN** todos los scripts, estilos, fuentes, iconos y el logotipo se resuelven desde la propia carpeta y no existe ninguna dependencia externa crítica para renderizar o operar el portal

### Requirement: Apertura local y publicación en subruta
El portal SHALL funcionar tanto con el protocolo `file://` como publicado en cualquier subruta de un alojamiento estático, usando rutas relativas para sus activos y navegación por fragmento (`hash`) que no requiera reescritura de URL en el servidor.

#### Scenario: Publicación en una subruta
- **WHEN** el portal se publica en una ruta como `https://ejemplo.test/max-software/portal/` y se abre esa URL
- **THEN** todos los activos cargan con rutas relativas, la selección de perfil es la primera vista y la navegación interna no produce errores 404 al recargar

#### Scenario: Apertura con doble clic desde el sistema de archivos
- **WHEN** se abre `portal/index.html` mediante `file://` en un navegador compatible
- **THEN** la aplicación se inicializa, la navegación por hash funciona y las funciones locales de nomenclatura, prompts y checklist operan sin bloques por CORS

### Requirement: Operación sin conexión para funciones locales
Con el portal abierto desde una carpeta local y sin conexión a internet, todas sus funciones locales —selección de perfil, navegación, mapa del proceso, progreso, asistente de nomenclatura, biblioteca de prompts, checklist e impresión— SHALL seguir operativas; solo la apertura de destinos externos queda supeditada a la conectividad y al navegador.

#### Scenario: Recorrido completo sin red
- **WHEN** se abre el portal local con la red desconectada y se recorren perfil, etapas, nomenclatura, copia de prompts, checklist e impresión
- **THEN** todas las funciones locales descritas funcionan y no aparece ninguna pantalla en blanco ni error no controlado

#### Scenario: Enlace externo sin red
- **WHEN** con la red desconectada el usuario activa una acción externa disponible
- **THEN** el portal permanece operativo en su pestaña y el fallo de carga del destino queda del lado del navegador, sin alterar el estado de la sesión

### Requirement: Navegación por hash e historial
La navegación SHALL usar rutas de fragmento con segmentos fijos; los controles Atrás y Adelante del navegador SHALL reflejar los cambios de vista y etapa sin recargar la página, respetando las reglas de acceso de `profile-views`, y una recarga SHALL reiniciar la sesión en la selección de perfil.

#### Scenario: Atrás y Adelante entre vistas
- **WHEN** el usuario pasa de la selección de perfil al espacio de trabajo, cambia de etapa y pulsa Atrás dos veces
- **THEN** vuelve a la etapa anterior y luego a la vista anterior sin recargar la página ni perder el estado correspondiente a la vista restaurada

#### Scenario: Ruta desconocida o no autorizada
- **WHEN** se abre o navega a un hash inexistente o a una vista de perfil sin perfil activo
- **THEN** el portal muestra la selección de perfil y no una pantalla en blanco ni un error

### Requirement: Compatibilidad con navegadores actuales
El portal SHALL funcionar en las versiones estables actual y anterior de Chrome, Edge, Firefox y Safari para escritorio en Windows y macOS, y SHALL mantener operativa al menos la vista del Cliente en navegadores móviles equivalentes, sin depender de características experimentales no disponibles.

#### Scenario: Matriz mínima de navegadores
- **WHEN** se ejecuta el recorrido de aceptación en las versiones estables actual y anterior de Chrome, Edge, Firefox y Safari
- **THEN** la selección de perfil, la navegación, la nomenclatura, la copia con su alternativa, la checklist y la impresión funcionan sin errores de script

#### Scenario: Vista del Cliente en móvil
- **WHEN** se abre la vista del Cliente en un navegador móvil compatible
- **THEN** la acción «Iniciar Solicitud de Consulta Legal» y los avisos permanentes son legibles y operables sin desplazamiento horizontal

### Requirement: Paquete de entrega documentado
La entrega SHALL incluir la carpeta `portal/` ejecutable y un `README.md` que explique cómo abrir el portal, cómo configurar las siete claves de `config.js`, cómo sustituir el logotipo, cómo validar y actualizar la biblioteca de prompts, cómo imprimir la checklist y qué elementos no deben modificarse ni usarse con datos reales.

#### Scenario: Documentación suficiente para operar el portal
- **WHEN** una persona distinta del equipo de desarrollo sigue el `README.md` desde cero
- **THEN** puede abrir el portal, configurar un enlace HTTPS, sustituir el logotipo, localizar el procedimiento de validación de prompts y comprobar el estado «Pendiente de configuración» sin leer el código fuente

#### Scenario: Advertencia de uso demostrativo
- **WHEN** se revisa el `README.md`
- **THEN** incluye una advertencia visible de que el portal no almacena datos de expedientes, no es un control de acceso y la demostración debe realizarse con el caso ficticio
