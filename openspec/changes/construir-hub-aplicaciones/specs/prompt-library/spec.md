# Spec Delta

## Purpose

Pone a disposición del Asistente Legal los prompts validados para ejecutar los análisis en Prudencia.ai, junto con criterios de salida y verificación, sin ejecutar inteligencia artificial ni enviar datos desde el hub.

## ADDED Requirements

### Requirement: Inventario de cinco plantillas
La biblioteca SHALL contener exactamente cinco plantillas: P1 para el análisis de la entrevista inicial, P2 para cronología y resumen, P3 para revisión formal de contratos, P4 para redacción de borradores y P7 para la lista de verificación de entrega; cada plantilla SHALL incluir identificador, versión, título, cuándo usarla, texto del prompt, salida esperada, puntos de verificación y estado de validación.

#### Scenario: Inventario completo de prompts
- **WHEN** se inspecciona la biblioteca de contenido del portal
- **THEN** existen exactamente cinco plantillas con identificadores P1, P2, P3, P4 y P7, todas con todos los campos obligatorios y metadatos de validación completos, y no existe plantilla de IA para P5 ni P6

#### Scenario: La plantilla de cierre corresponde a la lista de verificación
- **WHEN** se consulta la plantilla P7
- **THEN** su título y su texto solicitan el índice consolidado y el estado de completitud del expediente para revisión del abogado supervisor, sin emitir aprobación jurídica ni sustituir al abogado

### Requirement: Validación trazable de plantillas
Cada plantilla SHALL tener estado «validada» o «respaldo»; el estado «validada» SHALL exigir responsable aprobador, fecha y referencia de evidencia de su prueba en Prudencia.ai, y mientras sea «respaldo» la interfaz SHALL identificarla visiblemente como «Versión de respaldo» y MUST NOT presentarla como validada.

#### Scenario: Plantilla validada con evidencia
- **WHEN** una plantilla tiene estado «validada», aprobador, fecha y referencia de evidencia registrados
- **THEN** la interfaz puede mostrarla como validada y su control de copia se etiqueta como prompt validado

#### Scenario: Plantilla de respaldo sin evidencia
- **WHEN** una plantilla no tiene evidencia completa de validación
- **THEN** la interfaz muestra «Versión de respaldo» junto al prompt y ningún texto la llama validada

#### Scenario: Puerta de contenido para entregar
- **WHEN** se verifica la entrega final del portal
- **THEN** las cinco plantillas están en estado «validada» con su evidencia referenciada en la documentación; si alguna sigue en «respaldo», la biblioteca de prompts se considera incompleta

### Requirement: Copia exacta del prompt
El control «Copiar prompt» de cada tarjeta SHALL copiar únicamente el texto del prompt de su plantilla, sin título, metadatos ni datos del caso, conservando espacios y saltos de línea; SHALL confirmar el éxito de forma visible y mediante región `aria-live` y, si falla el portapapeles, SHALL ofrecer el texto completo seleccionable sin simular éxito.

#### Scenario: Contenido copiado idéntico al prompt almacenado
- **WHEN** el Asistente Legal activa «Copiar prompt» en la tarjeta de cronología y resumen
- **THEN** el portapapeles contiene exactamente el texto del prompt P2, sin título, versión, puntos de verificación ni código de caso, y aparece una confirmación visible y anunciada

#### Scenario: Cada tarjeta copia su propia plantilla
- **WHEN** se activa «Copiar prompt» sucesivamente en P1, P2, P3, P4 y P7
- **THEN** cada acción copia el texto de la plantilla correspondiente y nunca el de otra, incluso si antes se editó el apellido o se generó un código de caso

#### Scenario: Fallo del portapapeles con texto de respaldo
- **WHEN** el navegador rechaza la escritura en el portapapeles
- **THEN** se informa el fallo sin mostrar confirmación de éxito y el texto completo del prompt queda visible y seleccionable para copia manual

### Requirement: Criterios de salida y verificación visibles
Cada plantilla SHALL exponer al Asistente Legal su propósito de uso, la salida esperada y los puntos de verificación; en las tarjetas de P1–P4 estos contenidos SHALL poder consultarse mediante «Qué verificar», y en P7 SHALL estar disponibles junto al control de copia del prompt de lista de verificación.

#### Scenario: Consulta de qué verificar en una tarjeta de análisis
- **WHEN** el Asistente Legal despliega «Qué verificar» en la tarjeta de revisión formal de contratos
- **THEN** se muestran la finalidad, la salida esperada y los puntos de verificación de P3, sin modificar el portapapeles ni el estado del proceso

#### Scenario: Verificación disponible para la lista de entrega
- **WHEN** el Asistente Legal revisa la tarjeta P7 antes de copiar su prompt
- **THEN** puede consultar la salida esperada y los puntos de verificación de la lista de entrega sin abandonar la etapa «Control y Entrega»

### Requirement: Sin ejecución de IA ni personalización con datos
La biblioteca SHALL ser local y estática; MUST NOT ejecutar prompts, llamar a modelos o API, ni abrir Prudencia.ai como efecto de copiar; los textos de los prompts SHALL ser fijos y MUST NOT interpolar en ellos datos del caso, del usuario o de la sesión.

#### Scenario: Copiar no ejecuta ni abre nada
- **WHEN** el usuario activa «Copiar prompt»
- **THEN** no se realiza ninguna petición de red, no se abre ninguna pestaña y el único efecto es la escritura en el portapapeles con su confirmación

#### Scenario: Prompt independiente de los datos de sesión
- **WHEN** se comparan el prompt almacenado y el texto copiado después de escribir un apellido o generar un código
- **THEN** ambos son idénticos y no contienen el apellido, el código de caso, la etapa ni el progreso de la sesión
