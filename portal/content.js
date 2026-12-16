(function (root) {
  'use strict';

  // Catálogo de etapas del espacio de trabajo.
  const STAGES = [
    {
      id: 'admision',
      number: 1,
      title: 'Admisión y Expediente',
      description: 'Registra la solicitud, consolida el código y organiza los recaudos.',
      processIds: ['P5', 'P6']
    },
    {
      id: 'analisis',
      number: 2,
      title: 'Análisis Jurídico IA',
      description: 'Ejecuta los cuatro análisis en Prudencia.ai y verifica sus citas.',
      processIds: ['P1', 'P2', 'P3', 'P4']
    },
    {
      id: 'entrega',
      number: 3,
      title: 'Control y Entrega',
      description: 'Da seguimiento, completa la checklist y marca el caso listo para abogado.',
      processIds: ['P7']
    }
  ];

  // Catálogo de los siete procesos, ordenados por etapa.
  const PROCESSES = [
    {
      id: 'P5',
      stage: 'admision',
      title: 'Admisión y registro del cliente',
      description: 'Registra la solicitud y el consentimiento en el formulario cifrado.',
      tools: ['CryptPad'],
      actions: [
        { kind: 'link', key: 'formulario', label: 'Abrir formulario de admisión' }
      ],
      note: 'El código de caso oficial se genera en Prudencia.ai y se consolida en el formulario de admisión de CryptPad.'
    },
    {
      id: 'P6',
      stage: 'admision',
      title: 'Gestión y organización del expediente',
      description: 'Organiza los recaudos en la carpeta cifrada y mantén actualizado el Índice Maestro.',
      tools: ['CryptPad'],
      actions: [
        { kind: 'link', key: 'carpeta', label: 'Abrir carpeta del expediente' },
        { kind: 'link', key: 'indice', label: 'Abrir Índice Maestro' }
      ],
      subfolders: [
        '01_Admision',
        '02_Recaudos_Probatorios',
        '03_Analisis_IA',
        '04_Borradores_Escritos',
        '05_Plantillas_Institucionales'
      ]
    },
    {
      id: 'P1',
      stage: 'analisis',
      title: 'Análisis de la entrevista inicial',
      description: 'Extrae partes, hechos, fechas y vacíos probatorios de la entrevista.',
      tools: ['Prudencia.ai'],
      actions: [
        { kind: 'prompt', promptId: 'p1', label: 'Copiar prompt' },
        { kind: 'link', key: 'prudencia', label: 'Abrir espacio en Prudencia.ai', secondary: true }
      ]
    },
    {
      id: 'P2',
      stage: 'analisis',
      title: 'Cronología y resumen',
      description: 'Ordena los hechos con cita a documento y página, y sintetiza lo esencial.',
      tools: ['Prudencia.ai'],
      actions: [
        { kind: 'prompt', promptId: 'p2', label: 'Copiar prompt' },
        { kind: 'link', key: 'prudencia', label: 'Abrir espacio en Prudencia.ai', secondary: true }
      ]
    },
    {
      id: 'P3',
      stage: 'analisis',
      title: 'Revisión formal de contratos',
      description: 'Detecta cláusulas omitidas, datos incompletos e inconsistencias formales.',
      tools: ['Prudencia.ai'],
      actions: [
        { kind: 'prompt', promptId: 'p3', label: 'Copiar prompt' },
        { kind: 'link', key: 'prudencia', label: 'Abrir espacio en Prudencia.ai', secondary: true }
      ]
    },
    {
      id: 'P4',
      stage: 'analisis',
      title: 'Redacción asistida de borradores',
      description: 'Genera un borrador editable en DOCX con la plantilla institucional.',
      tools: ['Prudencia.ai'],
      actions: [
        { kind: 'prompt', promptId: 'p4', label: 'Copiar prompt' },
        { kind: 'link', key: 'prudencia', label: 'Abrir espacio en Prudencia.ai', secondary: true }
      ],
      note: 'Al exportar el DOCX, guárdalo en 04_Borradores_Escritos desde la etapa Control y Entrega.'
    },
    {
      id: 'P7',
      stage: 'entrega',
      title: 'Control, seguimiento de plazos y entrega',
      description: 'Da seguimiento al estado, vigila los plazos y consolida la entrega al abogado supervisor.',
      tools: ['CryptPad', 'Prudencia.ai'],
      actions: [
        { kind: 'link', key: 'kanban', label: 'Abrir Tablero Kanban' },
        { kind: 'link', key: 'calendario', label: 'Abrir Calendario de plazos' },
        { kind: 'link', key: 'borradores', label: 'Abrir carpeta 04_Borradores_Escritos' },
        { kind: 'prompt', promptId: 'p7', label: 'Copiar prompt de lista de verificación' },
        { kind: 'link', key: 'prudencia', label: 'Abrir espacio en Prudencia.ai', secondary: true }
      ],
      note: 'Las alertas preventivas de 72 horas se configuran y revisan en el Calendario de CryptPad.'
    }
  ];

  // Flujo de valor completo: de la solicitud del cliente a la entrega al abogado supervisor.
  const VALUE_FLOW_ORDER = ['P5', 'P6', 'P1', 'P2', 'P3', 'P4', 'P7'];

  function getContentProcess(processId) {
    for (let i = 0; i < PROCESSES.length; i += 1) {
      if (PROCESSES[i].id === processId) return PROCESSES[i];
    }
    return null;
  }

  function buildFlowStage(id, number, title, lead, processIds) {
    const processTitles = [];
    const tools = [];
    processIds.forEach(function (processId) {
      const process = getContentProcess(processId);
      if (!process) return;
      processTitles.push(process.title);
      (process.tools || []).forEach(function (tool) {
        if (tools.indexOf(tool) === -1) tools.push(tool);
      });
    });
    return {
      id: id,
      number: number,
      title: title,
      lead: lead,
      processIds: processIds.slice(),
      processTitles: processTitles,
      tools: tools
    };
  }

  const VALUE_FLOW = {
    title: 'Flujo de valor',
    eyebrow: 'Recorrido completo',
    overviewEyebrow: 'De la solicitud a la entrega',
    overviewLead: 'Tres etapas y siete procesos que alternan CryptPad y Prudencia.ai, desde la solicitud del cliente hasta la entrega al abogado supervisor.',
    workspaceLead: 'Siete procesos en tres etapas: CryptPad y Prudencia.ai se alternan hasta la entrega al abogado supervisor.',
    steps: VALUE_FLOW_ORDER.map(function (processId, index) {
      const process = getContentProcess(processId);
      return {
        id: processId,
        number: index + 1,
        title: process ? process.title : '',
        tools: process ? process.tools.slice() : []
      };
    }),
    returnStep: {
      processId: 'P6',
      after: 'P4',
      before: 'P7',
      folder: '04_Borradores_Escritos',
      tool: 'CryptPad',
      label: 'Retorno al expediente',
      workspaceLead: 'el DOCX de la redacción asistida se guarda en',
      overviewLead: 'el borrador DOCX de la redacción asistida se guarda en',
      suffix: 'antes del control y la entrega.'
    },
    overviewStages: [
      buildFlowStage('admision', 1, 'Admisión y Expediente', 'Registro del cliente, carpeta cifrada e Índice Maestro.', ['P5', 'P6']),
      buildFlowStage('analisis', 2, 'Análisis Jurídico IA', 'Cuatro análisis con citas verificables en Prudencia.ai.', ['P1', 'P2', 'P3', 'P4']),
      buildFlowStage('entrega', 3, 'Control y Entrega', 'Seguimiento de plazos, checklist manual y entrega al abogado supervisor.', ['P7'])
    ],
    close: 'La checklist manual habilita la marca «Listo para abogado»; la aprobación y la firma se realizan fuera del portal.'
  };

  // Biblioteca de prompts (línea base del Anexo A, en estado de respaldo).
  const PROMPTS = [
    {
      id: 'p1',
      process: 'P1',
      version: '1.0',
      title: 'Análisis de la entrevista inicial',
      status: 'respaldo',
      validatedBy: null,
      validatedAt: null,
      evidence: null,
      whenToUse: 'al recibir la transcripción o las notas de la entrevista inicial.',
      expectedOutput: 'ficha estructurada con partes, hechos, fechas y vacíos probatorios, con cita por hecho.',
      verify: [
        'que cada hecho tenga cita',
        'que los vacíos estén marcados',
        'que no haya partes ni fechas inventadas'
      ],
      text: 'Actúa como analista jurídico. De la transcripción o notas de la entrevista adjunta, extrae una ficha estructurada con: partes intervinientes, hechos preliminares, fechas relevantes y vacíos probatorios. Devuelve una tabla con cita de página o párrafo para cada hecho. Si un dato no consta, escribe “NO CONSTA”; no inventes información.'
    },
    {
      id: 'p2',
      process: 'P2',
      version: '1.0',
      title: 'Cronología y resumen',
      status: 'respaldo',
      validatedBy: null,
      validatedAt: null,
      evidence: null,
      whenToUse: 'cuando el expediente ya tiene recaudos suficientes para ordenar los hechos.',
      expectedOutput: 'cronología ascendente con fecha, hecho, documento y página; contradicciones marcadas; resumen ejecutivo de hasta 300 palabras.',
      verify: [
        'que cada cita exista en el documento',
        'que las fechas sean coherentes',
        'que las contradicciones estén señaladas'
      ],
      text: 'Construye una cronología ascendente del expediente adjunto. Para cada hito indica: fecha, hecho, documento de origen y página. Máximo 20 hitos. Marca las contradicciones entre documentos. Al final, genera un resumen ejecutivo de máximo 300 palabras con referencias a las fuentes. No agregues hechos que no estén en los documentos.'
    },
    {
      id: 'p3',
      process: 'P3',
      version: '1.0',
      title: 'Revisión formal de contratos',
      status: 'respaldo',
      validatedBy: null,
      validatedAt: null,
      evidence: null,
      whenToUse: 'al revisar formalmente un contrato frente a la lista de cláusulas esenciales.',
      expectedOutput: 'tabla de hallazgos con cláusula, estado, página, severidad y recomendación.',
      verify: [
        'que las omisiones sean reales',
        'que las páginas coincidan',
        'que no confunda forma con fondo'
      ],
      text: 'Revisa el contrato adjunto contra la lista de cláusulas esenciales de la plantilla institucional. Devuelve una tabla con: cláusula, estado (presente / ausente / inconsistente), página, severidad (alta / media / baja) y recomendación. Señala discrepancias de fechas, montos y datos de las partes, incluida la cláusula de jurisdicción y la fecha de vigencia. No emitas opinión de fondo ni sustituyas al abogado.'
    },
    {
      id: 'p4',
      process: 'P4',
      version: '1.0',
      title: 'Redacción asistida de borradores',
      status: 'respaldo',
      validatedBy: null,
      validatedAt: null,
      evidence: null,
      whenToUse: 'después de validar cronología y resumen y con la plantilla institucional adjunta.',
      expectedOutput: 'borrador preliminar editable en DOCX, con marcas [VERIFICAR] donde falte información.',
      verify: [
        'formato',
        'citas',
        'datos de las partes',
        'coherencia con la cronología',
        'marcas [VERIFICAR]'
      ],
      text: 'Redacta un borrador preliminar de escrito legal usando únicamente la cronología validada y la plantilla institucional adjunta. Mantén el formato de títulos, tablas y citas. Marca con [VERIFICAR] todo dato que falte o que deba confirmar el abogado. Entrega el resultado en formato editable DOCX.'
    },
    {
      id: 'p7',
      process: 'P7',
      version: '1.0',
      title: 'Lista de verificación de entrega',
      status: 'respaldo',
      validatedBy: null,
      validatedAt: null,
      evidence: null,
      whenToUse: 'antes de marcar el caso como listo para abogado y de consolidar la entrega.',
      expectedOutput: 'índice consolidado y estado de completitud del expediente, con faltantes e inconsistencias citadas.',
      verify: [
        'que el índice coincida con los archivos y el Índice Maestro',
        'que los faltantes estén sustentados',
        'que no se emita aprobación jurídica'
      ],
      text: 'Actúa como asistente de control de calidad documental. Con los archivos del expediente adjunto, elabora la lista de verificación de entrega y el índice consolidado: (1) documentos que componen el expediente, versión y ubicación en el Índice Maestro; (2) estado de completitud por sección, indicando qué falta; (3) inconsistencias, contradicciones o datos que requieran confirmación; (4) índice consolidado final. Cita el documento y la página de cada afirmación. Si un dato o documento no consta, escribe “NO CONSTA”; no inventes información. No emitas aprobación jurídica ni sustituyas al abogado supervisor.'
    }
  ];

  // Opciones cerradas del asistente de nomenclatura.
  const NAMING_OPTIONS = {
    processes: [
      { value: 'P1', label: 'P1 — Análisis de la entrevista inicial' },
      { value: 'P2', label: 'P2 — Cronología y resumen' },
      { value: 'P3', label: 'P3 — Revisión formal de contratos' },
      { value: 'P4', label: 'P4 — Redacción asistida de borradores' },
      { value: 'P5', label: 'P5 — Admisión y registro del cliente' },
      { value: 'P6', label: 'P6 — Gestión y organización del expediente' },
      { value: 'P7', label: 'P7 — Control, seguimiento de plazos y entrega' }
    ],
    docTypes: [
      { value: 'Acta', label: 'Acta' },
      { value: 'Ficha', label: 'Ficha' },
      { value: 'Cronologia', label: 'Cronología' },
      { value: 'Resumen', label: 'Resumen' },
      { value: 'Contrato', label: 'Contrato' },
      { value: 'BorradorEscrito', label: 'Borrador de escrito' },
      { value: 'Reporte', label: 'Reporte' },
      { value: 'Indice', label: 'Índice' }
    ],
    extensions: ['.docx', '.pdf']
  };

  const api = { STAGES, PROCESSES, PROMPTS, NAMING_OPTIONS, VALUE_FLOW };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  if (root) root.MAX_HUB_CONTENT = api;
})(typeof window !== 'undefined' ? window : null);
