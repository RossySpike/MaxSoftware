# Viabilidad técnica de integración — CryptPad y Prudencia.ai

**Max Software · Suite Integrada — Espacio del Paralegal**
Verificación hecha el 14 de diciembre de 2026, con la documentación oficial de ambos productos.

> **Pregunta que responde:** ¿CryptPad o Prudencia.ia ofrecen una API que permita al portal crear carpetas, lanzar análisis o leer resultados automáticamente?
>
> **Respuesta corta:** CryptPad tiene una API, pero es de embebido y exige que el integrador sea dueño del almacenamiento y de las claves. Prudencia solo ofrece API en su plan empresarial y su dominio real no es el que figura en el SRS. **La decisión de arquitectura no cambia: enlaces profundos.**

---

## 1. CryptPad

### 1.1 Qué existe

CryptPad publica una **Integration API** oficial desde la versión **2024.6**. El archivo es `cryptpad-api.js` y se carga en el cliente:

```html
<script src="https://{tu-instancia}/cryptpad-api.js"></script>
<script>
  window.CryptPadAPI("contenedor", {
    document: { url, fileType, title, key },
    documentType: "doc",        // "pad", "sheet", "doc", "presentation", "code"
    mode: "edit",               // o "view"
    autosave: 30,
    events: { onSave, onNewKey, onHasUnsavedChanges, onUserlistChange }
  });
</script>
```

Repositorio oficial: `github.com/cryptpad/cryptpad-api-examples` (MIT). Demo: `api-examples.dev.cryptpad.net`.

### 1.2 Qué no existe

- **No hay API REST pública para crear carpetas, formularios, tableros Kanban o calendarios.** El contenido se cifra en el cliente; el servidor no puede escribirlo ni leerlo.
- Los únicos endpoints de servidor son internos o de diagnóstico (`/api/config`, `/api/profiling` si se habilita en el panel), no una API de negocio.

### 1.3 Los cuatro bloqueos

| # | Requisito de la API | Qué implica para el proyecto |
|---|---|---|
| 1 | Instancia propia con **“remote embedding”** activado en el panel de administración | En `cryptpad.fr` no se puede activar: su CSP declara `child-src https://cryptpad.fr`, así que solo acepta marcos de sí mismo |
| 2 | **El servicio integrador gestiona el almacenamiento** y la rotación de claves | Obliga a un backend que guarde documentos cifrados: lo que §8.1 y la rúbrica prohíben |
| 3 | *“The data is end-to-end encrypted on the CryptPad side but **doesn't persist**”* | Sin backend propio no hay documento que mostrar: la sesión colaborativa se destruye al salir |
| 4 | *“Applications that use Euro-Office (Sheets, Document, Presentation) **cannot be embedded** even if this setting is active”* | Quedan fuera justo las tres apps que necesitamos: Índice Maestro, borradores DOCX y plantillas |

### 1.4 Veredicto

Usar la API convertiría al portal en **dueño del dato y de las claves**. Eso invierte la arquitectura: el portal pasaría de capa de interfaz a responsable del almacenamiento, y habría que defenderlo ante el jurado como un componente funcional propio.

**Decisión:** se mantienen los **enlaces profundos** (`target="_blank"`, `rel="noopener noreferrer"`) y la regla de que el portal no recibe, no transmite y no guarda contenido de expedientes.

---

## 2. Prudencia

### 2.1 Dos hallazgos urgentes

1. **El dominio del SRS no existe.** `prudencia.ia` no resuelve DNS. El producto real es **`prudencia.ai`** (Barcelona, España). Un botón apuntando a `.ia` falla en vivo. Hay que corregirlo en `config.js`, en las diapositivas y, si se puede, en el SRS.
2. **No hay API pública.** La web lista el acceso por API **solo en el plan “A medida”**. Los planes Free, Pro y Teams no lo incluyen.

### 2.2 Planes (precios de lista, sin IVA)

| Plan | Precio | API | Notas |
|---|---|---|---|
| Free | 0 € | No | 25 interacciones; sirve para probar, no para ensayar diez veces |
| Pro | 79 €/mes | No | Documentos, audios, base de conocimiento, Gems, Radar |
| Teams | 138 €/mes | No | 2 a 5 usuarios, expedientes compartidos |
| A medida | A convenir | **Sí** | Usuarios ilimitados, marca propia, formación, soporte prioritario |

### 2.3 Lo que sí es aprovechable

| Función | Cómo se usa en el proyecto |
|---|---|
| **Gems** (asistentes con instrucciones propias) | Guardar los cuatro prompts del Apéndice C como Gems. Así el botón “Copiar Prompt/Skill Validado” tiene un destino real y el análisis arranca en un clic |
| **Expedientes y subexpedientes** | Replican la lógica del P6 dentro de la herramienta; refuerza la narrativa de aislamiento |
| **Subida de PDF, DOCX, imágenes y audio** | Permite cargar Contrato Individual, Addendum, Extracto Bancario y Acta E tal como pide la parametrización |
| **Exportación a Word y PDF** | Cierra el P4 con el DOCX que vuelve a `04_Borradores_Escritos` |
| **Declaración de privacidad** | “Sin almacenar tus documentos, sin entrenarse con tu trabajo”: es el RNF-NoEntrenamientoIA dicho por el proveedor |

### 2.4 El detalle incómodo

El corpus de Prudencia es **derecho español**: BOE, legislación autonómica, Tribunal Supremo, TJUE, doctrina administrativa. El caso piloto `EXP-2026-001 / INSP-CCS-2026-4419 — María Elena Gómez vs Logística del Sur C.A.` parece venezolano.

No es bloqueante si se encuadra bien:

- **P1** extrae hechos y vacíos probatorios: no requiere derecho nacional.
- **P2** ordena cronología con cita a documento y página: tampoco.
- **P3** es **revisión formal** de cláusulas, no opinión de fondo.
- **P4** redacta con la plantilla institucional.

Lo que no conviene pedirle es que fundamente en normativa venezolana: no la tiene. Si el jurado pregunta, la respuesta es: “la herramienta analiza documentos y redacta; el criterio jurídico y la firma son del abogado”.

---

## 3. Qué cambia y qué no

| Aspecto | Antes | Después de la verificación |
|---|---|---|
| Arquitectura | 3 capas con enlaces | Igual |
| Portal | Estático, sin backend | Igual |
| Integración | Enlaces profundos | Igual, y ahora con argumento técnico |
| URL de Prudencia | `prudencia.ia` | **`prudencia.ai`** |
| Prompts | Tarjetas con “copiar” | Además, cuatro **Gems** creados en Prudencia |
| Riesgo de demo | Enlace roto | Detectado y corregido antes del ensayo |

---

## 4. La frase para el jurado

> **“Evaluamos la API de integración de CryptPad: exige que el integrador gestione el almacenamiento y las claves, y no permite embeber las aplicaciones de oficina. Por eso el portal enlaza y no integra: si integrara, el portal sería el responsable del dato.”**

Versión de 15 segundos, para el cierre:

> **“CryptPad sí tiene API, pero está diseñada para que otro sistema guarde los documentos. Nuestro portal no guarda nada: por eso usa enlaces y no integración.”**
