# Spec Delta

## Purpose

Proporciona un asistente local que genera y copia la nomenclatura normalizada de casos y archivos, evita errores de tipeo y deja claro que el registro oficial del código ocurre en CryptPad, no en el portal.

## ADDED Requirements

### Requirement: Entradas controladas del asistente
El asistente SHALL solicitar año, número correlativo, apellido del cliente, proceso, tipo de documento, versión y extensión; proceso, tipo y extensión SHALL elegirse de listas cerradas, y año, correlativo, apellido y versión SHALL validarse con reglas explícitas.

#### Scenario: Controles y listas cerradas
- **WHEN** se abre el asistente de nomenclatura en la etapa 1
- **THEN** el proceso se elige entre exactamente siete opciones (P1 a P7), el tipo entre ocho opciones (`Acta`, `Ficha`, `Cronologia`, `Resumen`, `Contrato`, `BorradorEscrito`, `Reporte`, `Indice`) y la extensión entre `.docx` y `.pdf`; ninguno de esos tres campos admite texto libre

#### Scenario: Reglas numéricas y de apellido
- **WHEN** se revisan las ayudas y la validación de los campos restantes
- **THEN** el año exige un entero de cuatro dígitos entre 2000 y 2100, el correlativo un entero de 1 a 999 escrito con 1 a 3 dígitos, la versión un entero de 1 a 999 escrita con 1 a 3 dígitos y el apellido entre 1 y 40 caracteres una vez normalizado

### Requirement: Formato y normalización de salidas
Con entradas válidas, el asistente SHALL generar tres salidas: código `EXP-AAAA-NNN`, nombre de archivo `EXP-AAAA-NNN_Pn_Tipo_vN.ext` y carpeta raíz sugerida `EXP-AAAA-NNN - APELLIDO`; el correlativo se rellena a tres dígitos, la versión se muestra sin ceros a la izquierda y el apellido se normaliza a mayúsculas ASCII separando palabras con `_`.

#### Scenario: Ejemplo canónico de nomenclatura
- **WHEN** se introducen año 2026, correlativo 1, apellido «Gómez», proceso P4, tipo `BorradorEscrito`, versión 1 y extensión `.docx`
- **THEN** las salidas son `EXP-2026-001`, `EXP-2026-001_P4_BorradorEscrito_v1.docx` y `EXP-2026-001 - GOMEZ`

#### Scenario: Normalización de apellidos con tildes, ñ y separadores
- **WHEN** se introduce el apellido «  de la Cruz-Núñez  » con proceso P2, tipo `Cronologia`, versión 2 y extensión `.pdf`
- **THEN** la carpeta sugerida es `EXP-AAAA-NNN - DE_LA_CRUZ_NUNEZ` con el código generado, y el nombre de archivo usa `P2`, `Cronologia` y `v2.pdf` sin tildes ni ñ

#### Scenario: Límites numéricos válidos
- **WHEN** se introducen correlativo 999 y versión 999 con el resto de campos válidos
- **THEN** el código termina en `-999` y el nombre de archivo en `_v999.ext`, sin desbordamiento ni truncamiento

### Requirement: Validación en vivo tolerante a errores
El asistente SHALL validar los campos mientras se editan o al perder el foco, SHALL mostrar cada error junto al campo con una indicación de cómo corregirlo y SHALL mantener las salidas y los controles de copia deshabilitados hasta que todas las entradas sean válidas; MUST NOT corregir silenciosamente un valor inválido.

#### Scenario: Salidas bloqueadas mientras hay errores
- **WHEN** se escribe `1000` en el correlativo o `0` en la versión
- **THEN** aparece un error inline asociado al campo que explica el rango permitido, no se muestran salidas copiables y los controles de copia están deshabilitados

#### Scenario: Un valor inválido no se corrige en silencio
- **WHEN** se escribe `2026-1` o `abc` en el correlativo
- **THEN** el campo se marca inválido con un mensaje de corrección y no se transforma automáticamente en un número válido ni se generan salidas

#### Scenario: Corrección inmediata
- **WHEN** el usuario corrige el único campo inválido
- **THEN** el error desaparece sin recargar, las tres salidas se actualizan y los controles de copia quedan habilitados

### Requirement: Copia fiable con alternativa manual
El asistente SHALL ofrecer controles explícitos para copiar el código, el nombre de archivo y la carpeta sugerida; tras una copia exitosa SHALL confirmarlo de forma visible y mediante región `aria-live`, y si el portapapeles no está disponible SHALL informar el fallo y mantener las salidas como texto seleccionable para copia manual.

#### Scenario: Copia exitosa del nombre de archivo
- **WHEN** las salidas son válidas y el usuario activa «Copiar nombre de archivo»
- **THEN** el portapapeles contiene exactamente `EXP-2026-001_P4_BorradorEscrito_v1.docx`, aparece una confirmación visible y anunciada, y el foco permanece en el control activado

#### Scenario: Fallo del portapapeles sin falso éxito
- **WHEN** la escritura en el portapapeles es rechazada por el navegador
- **THEN** se informa que no se pudo copiar automáticamente, no se muestra ningún mensaje de éxito y las salidas siguen visibles y seleccionables para copia manual

### Requirement: El portal no es el sistema de registro
Las salidas del asistente SHALL presentarse como propuesta normalizada, no como registro oficial; la interfaz SHALL indicar que «El código se consolida al registrarlo en el formulario de admisión de CryptPad» y MUST NOT crear carpetas, registrar casos, reservar correlativos ni verificar unicidad.

#### Scenario: Aviso de registro oficial en CryptPad
- **WHEN** el asistente muestra salidas válidas
- **THEN** junto a ellas aparece el texto «El código se consolida al registrarlo en el formulario de admisión de CryptPad» y no se afirma que el caso ya esté registrado

#### Scenario: Sin efectos sobre el expediente ni unicidad
- **WHEN** se genera o copia un código, aunque coincida con el de otro caso
- **THEN** no se crea ninguna carpeta, no se envía ninguna petición, no se reserva el correlativo y no se declara que el código sea único

### Requirement: Integración con la sesión sin persistencia
Al generarse un código válido, el asistente SHALL actualizar el «Caso de trabajo» del espacio de trabajo y conservar entradas y salidas solo en memoria; MUST NOT incluirlas en URL, hash, almacenamiento del navegador ni solicitudes de red, y SHALL restablecerlas al recargar la página.

#### Scenario: Actualización inmediata del caso de trabajo
- **WHEN** el asistente pasa de entradas inválidas a un código válido
- **THEN** la cabecera del espacio de trabajo muestra ese código como «Caso de trabajo» sin recargar

#### Scenario: Sin rastro en URL, almacenamiento ni red
- **WHEN** se generan y copian código, apellido y nombre de archivo y se inspeccionan URL, almacenamiento del navegador y tráfico de red
- **THEN** ninguno contiene esos valores, y al recargar el portal las entradas y salidas quedan vacías

### Requirement: Salidas como texto plano no interpretado
El asistente SHALL tratar todos los valores introducidos como texto plano y SHALL construir las salidas solo con los caracteres permitidos por la normalización; ningún valor introducido SHALL interpretarse como HTML, script, selector o URL.

#### Scenario: Apellido con intento de inyección
- **WHEN** se introduce el apellido `<img src=x onerror=alert(1)>`
- **THEN** no se ejecuta ningún script, no se inserta un elemento `img` en el documento y la carpeta sugerida contiene solo letras mayúsculas, dígitos y guiones bajos derivados de la normalización

#### Scenario: Caracteres no normalizables
- **WHEN** el apellido está formado solo por signos o espacios sin ningún carácter alfanumérico
- **THEN** el campo se marca inválido y no se genera ninguna salida
