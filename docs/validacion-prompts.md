# Validación de prompts en Prudencia.ai

Documento de contenido, fuera del runtime del portal. Registra el estado de validación de las cinco plantillas de `portal/content.js` según el protocolo del Anexo B de `openspec/changes/construir-hub-aplicaciones/design.md`.

> **Estado a la fecha de la entrega (2026-12-15): las cinco plantillas permanecen en `respaldo`.** No se ha ejecutado ninguna validación real en Prudencia.ai desde este entorno de desarrollo, no existe evidencia de salida y verificación de citas, y la puerta de contenido de la entrega queda **bloqueada** (tareas 7.3–7.8 y 11.4 de `tasks.md`). Los metadatos `validatedBy`, `validatedAt` y `evidence` son `null` en `portal/content.js`.

## 1. Inventario y estado

| id | Proceso | Versión | Título | Estado | `validatedBy` | `validatedAt` (ISO 8601) | `evidence` | Resultado |
|---|---|---|---|---|---|---|---|---|
| `p1` | P1 | 1.0 | Análisis de la entrevista inicial | `respaldo` | `null` | `null` | `null` | Pendiente de validar en Prudencia.ai |
| `p2` | P2 | 1.0 | Cronología y resumen | `respaldo` | `null` | `null` | `null` | Pendiente de validar en Prudencia.ai |
| `p3` | P3 | 1.0 | Revisión formal de contratos | `respaldo` | `null` | `null` | `null` | Pendiente de validar en Prudencia.ai |
| `p4` | P4 | 1.0 | Redacción asistida de borradores | `respaldo` | `null` | `null` | `null` | Pendiente de validar en Prudencia.ai |
| `p7` | P7 | 1.0 | Lista de verificación de entrega | `respaldo` | `null` | `null` | `null` | Pendiente de validar en Prudencia.ai |

Los textos base son los del Anexo A de `design.md`. Mientras una plantilla esté en `respaldo`, la interfaz muestra la etiqueta visible «Versión de respaldo» y el texto «Pendiente de validar en Prudencia.ai»; el botón de copia funciona igual y nunca se presenta como validado.

## 2. Evidencia

No existe evidencia de validación en `docs/evidencia-prompts/`. La carpeta contiene únicamente un `LEEME.md` que marca su propósito y el bloqueo vigente; no debe interpretarse como evidencia. No se han inventado ejecuciones, salidas, fechas, responsables ni referencias de evidencia.

Cuando se ejecute la validación real, cada archivo de evidencia deberá guardarse en `docs/evidencia-prompts/` con un nombre trazable (por ejemplo `p1-v1.0-AAAA-MM-DD.md` o el identificador acordado con el equipo de Prudencia.ai) e incluir, como mínimo:

- Fecha y responsable de la ejecución.
- Versión exacta de la plantilla y texto ejecutado (sin instrucciones añadidas fuera de él).
- Expediente de prueba ficticio utilizado.
- Salida obtenida (íntegra o referenciada de forma verificable).
- Verificación de que la salida no inventa datos, que las citas son comprobables contra los recaudos y que cumple `expectedOutput` y los puntos de `verify`.
- Resultado de la revisión: aprobada, rechazada o requiere ajuste y nueva versión.

## 3. Protocolo de validación (Anexo B)

Por cada plantilla, con el caso ficticio y el entorno real de Prudencia.ai:

1. Ejecutar el texto tal como está en `portal/content.js`, sin añadir instrucciones fuera de él.
2. Guardar la evidencia descrita en la sección 2.
3. Revisar que la salida cumpla `expectedOutput` y que los puntos de `verify` sean comprobables.
4. Si se ajusta el texto, incrementar `version` y repetir la prueba.
5. Registrar en este documento `id`, `version`, `validatedBy`, `validatedAt` (ISO 8601) y `evidence` (ruta o identificador del archivo de evidencia), y marcar la fila como validada.
6. Actualizar en `portal/content.js` `status: 'validada'` junto con `validatedBy`, `validatedAt` y `evidence`; ejecutar `npm run test:unit` desde la raíz del proyecto para comprobar la integridad de contenido.

Sin los seis pasos, la plantilla permanece en `respaldo` y la puerta de contenido de `prompt-library` no se supera. El procedimiento no altera la estructura de los objetos de `PROMPTS` ni añade campos.

## 4. Criterios específicos por plantilla

| id | Salida esperada | Puntos a verificar en la evidencia |
|---|---|---|
| `p1` | Ficha estructurada con partes, hechos, fechas y vacíos probatorios, con cita por hecho. | Cada hecho tiene cita; los vacíos están marcados; no hay partes ni fechas inventadas. |
| `p2` | Cronología ascendente con fecha, hecho, documento y página; contradicciones marcadas; resumen ejecutivo de hasta 300 palabras. | Cada cita existe en el documento; las fechas son coherentes; las contradicciones están señaladas. |
| `p3` | Tabla de hallazgos con cláusula, estado, página, severidad y recomendación. | Las omisiones son reales; las páginas coinciden; no se confunde forma con fondo ni se emite opinión de fondo. |
| `p4` | Borrador preliminar editable en DOCX, con marcas `[VERIFICAR]` donde falte información. | Formato, citas, datos de las partes, coherencia con la cronología y presencia de marcas `[VERIFICAR]`. |
| `p7` | Índice consolidado y estado de completitud del expediente, con faltantes e inconsistencias citadas. | El índice coincide con los archivos y el Índice Maestro; los faltantes están sustentados; no se emite aprobación jurídica. |

## 5. Bloqueo de la puerta de contenido

- **Tareas bloqueadas:** 7.3, 7.4, 7.5, 7.6, 7.7, 7.8 (validación real y paso a `validada`) y 11.4 (puerta de contenido definitiva).
- **Motivo:** la validación exige ejecutar cada prompt en el entorno real de Prudencia.ai con el caso ficticio, con un responsable humano que revise la salida y las citas. Ese entorno, las cuentas y el caso piloto no están disponibles en este entorno de desarrollo; no se puede producir evidencia genuina.
- **Efecto:** las cinco plantillas siguen en `respaldo`, la prueba unitaria de integridad acepta ese estado con metadatos nulos y **la entrega queda expresamente bloqueada** hasta completar el protocolo. No se ha debilitado la prueba de integridad ni se han fabricado metadatos para simular la validación.
- **Cómo levantar el bloqueo:** completar los pasos de la sección 3 para P1, P2, P3, P4 y P7, actualizar este documento y `portal/content.js`, y volver a ejecutar `npm run test:unit` y `npm run test:e2e`. La prueba unitaria exige que toda plantilla en `validada` tenga `validatedBy`, `validatedAt` y `evidence` no vacíos.
