/*
 * Aplicación del Hub de Aplicaciones Max Software — Espacio del Paralegal.
 * Renderizado en memoria, navegación por hash y funciones locales.
 */
(function () {
  'use strict';

  var Core = window.MaxHubCore;
  var CONTENT = window.MAX_HUB_CONTENT || {
    STAGES: [], PROCESSES: [], PROMPTS: [], VALUE_FLOW: null,
    NAMING_OPTIONS: { processes: [], docTypes: [], extensions: [] }
  };
  if (!Core) return;

  var APP_NAME = 'Suite Integrada Max Software — Espacio del Paralegal';
  var DEMO_NOTICE = 'Vista demostrativa · El portal no almacena datos de expedientes';
  var PREVIEW_NOTICE = 'Vista previa de perfil. Los permisos reales se aplican en CryptPad y Prudencia.ai.';
  var MOTTO = 'La IA propone; el paralegal verifica; el abogado firma.';

  var TOOL_BY_KEY = {
    formulario: 'CryptPad',
    carpeta: 'CryptPad',
    indice: 'CryptPad',
    kanban: 'CryptPad',
    calendario: 'CryptPad',
    borradores: 'CryptPad',
    prudencia: 'Prudencia.ai'
  };

  var PROCESS_ICONS = {
    P1: 'search', P2: 'clock', P3: 'contract', P4: 'edit',
    P5: 'file', P6: 'folder', P7: 'checkDouble'
  };

  var CHECKLIST_DEFS = [
    { key: 'citations', id: 'chk-citations', label: 'Citas verificadas contra los recaudos originales' },
    { key: 'format', id: 'chk-format', label: 'Formato DOCX/PDF preservado' },
    { key: 'index', id: 'chk-index', label: 'Archivo registrado en el Índice Maestro' }
  ];

  var NAMING_FIELDS = [
    { key: 'year', base: 'naming-year' },
    { key: 'correlative', base: 'naming-correlative' },
    { key: 'surname', base: 'naming-surname' },
    { key: 'process', base: 'naming-process' },
    { key: 'docType', base: 'naming-doc-type' },
    { key: 'version', base: 'naming-version' },
    { key: 'extension', base: 'naming-extension' }
  ];

  var ICON_PATHS = {
    user: '<circle cx="12" cy="8" r="4"></circle><path d="M4 20c0-4 3.6-6 8-6s8 2 8 6"></path>',
    briefcase: '<rect x="3" y="7" width="18" height="13" rx="2"></rect><path d="M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2M3 12h18"></path>',
    scale: '<path d="M12 3v18M7 21h10M5 7h14M7 7l-3 6h6L7 7zM17 7l-3 6h6l-3-6z"></path>',
    file: '<path d="M14 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9l-6-6z"></path><path d="M14 3v6h6M8 13h8M8 17h5"></path>',
    folder: '<path d="M3 7a2 2 0 0 1 2-2h5l2 2h7a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7z"></path>',
    search: '<circle cx="10.5" cy="10.5" r="6.5"></circle><path d="M15.5 15.5 21 21"></path>',
    clock: '<circle cx="12" cy="12" r="9"></circle><path d="M12 7v5l3 2"></path>',
    contract: '<path d="M6 3h9l3 3v15H6z"></path><path d="M14 3v4h4M9 12h6M9 16h6"></path>',
    edit: '<path d="M4 20h4l10-10-4-4L4 16v4z"></path><path d="m13.5 6.5 4 4"></path>',
    check: '<path d="m5 12.5 4.5 4.5L19 7.5"></path>',
    checkDouble: '<path d="m3 12.5 3.5 3.5L13 9.5"></path><path d="m10.5 12.5 3.5 3.5L21 8.5"></path>',
    circle: '<circle cx="12" cy="12" r="7"></circle>',
    copy: '<rect x="8" y="8" width="11" height="12" rx="2"></rect><path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v10a2 2 0 0 0 2 2h2"></path>',
    external: '<path d="M14 4h6v6M20 4l-9 9"></path><path d="M18 14v4a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4"></path>',
    print: '<path d="M7 9V4h10v5"></path><rect x="4" y="9" width="16" height="8" rx="2"></rect><path d="M7 14h10v6H7z"></path>',
    warning: '<path d="M12 4 2.5 20h19L12 4z"></path><path d="M12 9v5M12 17h.01"></path>'
  };

  var app = document.getElementById('app');
  var state = Core.createInitialState();
  var currentResolved = null;
  var lastView = null;
  var lastStage = null;
  var hasRendered = false;
  var lastHandledHash = null;
  var pendingFocus = null;
  var namingBlurred = {};

  function icon(name, className) {
    var inner = ICON_PATHS[name] || '';
    return '<svg class="icon' + (className ? ' ' + className : '') + '" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">' + inner + '</svg>';
  }

  function escapeHtml(value) {
    return String(value === undefined || value === null ? '' : value).replace(/[&<>"']/g, function (ch) {
      if (ch === '&') return '&amp;';
      if (ch === '<') return '&lt;';
      if (ch === '>') return '&gt;';
      if (ch === '"') return '&quot;';
      return '&#39;';
    });
  }

  function announce(message) {
    var region = document.getElementById('anuncios');
    if (!region) return;
    region.textContent = '';
    region.textContent = message;
  }

  function getConfig() {
    try {
      return (window.MAX_HUB_CONFIG && typeof window.MAX_HUB_CONFIG === 'object') ? window.MAX_HUB_CONFIG : {};
    } catch (error) {
      return {};
    }
  }

  function getStageById(id) {
    var stages = CONTENT.STAGES || [];
    for (var i = 0; i < stages.length; i += 1) {
      if (stages[i].id === id) return stages[i];
    }
    return stages[0];
  }

  function getProcessById(id) {
    var list = CONTENT.PROCESSES || [];
    for (var i = 0; i < list.length; i += 1) {
      if (list[i].id === id) return list[i];
    }
    return null;
  }

  function getPromptByProcess(processId) {
    var list = CONTENT.PROMPTS || [];
    for (var i = 0; i < list.length; i += 1) {
      if (list[i].process === processId) return list[i];
    }
    return null;
  }

  function getPromptById(id) {
    var list = CONTENT.PROMPTS || [];
    for (var i = 0; i < list.length; i += 1) {
      if (list[i].id === id) return list[i];
    }
    return null;
  }

  function statusClassFor(text) {
    if (text === 'Hecho') return 'done';
    if (text === 'Listo para abogado') return 'ready';
    return 'pending';
  }

  function statusIconFor(statusClass) {
    if (statusClass === 'done') return icon('check');
    if (statusClass === 'ready') return icon('checkDouble');
    return icon('circle');
  }

  function renderExternalAction(key, label, contextId, options) {
    options = options || {};
    var result = Core.resolveDestination(getConfig(), key);
    var tool = TOOL_BY_KEY[key] || '';
    var buttonClass = 'btn ' + (options.primary ? 'btn-primary' : 'btn-secondary');
    if (result.ok) {
      return '<a class="' + buttonClass + ' action-link" data-config-key="' + escapeHtml(key) + '" href="' + escapeHtml(result.url) + '" target="_blank" rel="noopener noreferrer">' +
        escapeHtml(label) +
        '<span class="sr-only"> (se abre en una pestaña nueva en ' + escapeHtml(tool) + ')</span>' +
        '</a>';
    }
    var reasonId = 'reason-' + contextId;
    var reasonText = 'Pendiente de configuración: este enlace aún no está configurado.';
    return '<span class="unavailable-action">' +
      '<button type="button" class="' + buttonClass + ' btn-unavailable" data-config-key="' + escapeHtml(key) + '" aria-disabled="true" aria-describedby="' + reasonId + '" data-unavailable-reason="' + reasonId + '">' +
      escapeHtml(label) + '<span class="pending-text"> · Pendiente de configuración</span>' +
      '</button>' +
      '<span class="pending-reason" id="' + reasonId + '">' + reasonText + '</span>' +
      '</span>';
  }

  function renderHeader(options) {
    options = options || {};
    var html = '<header class="app-header">' +
      '<div class="header-main">' +
      '<div class="brand">' +
      '<img class="brand-logo" src="./assets/logo.svg" alt="" width="48" height="48">' +
      '<span class="brand-name">' + APP_NAME + '</span>' +
      '</div>' +
      '<div class="header-actions">';
    if (options.showCase) {
      var code = options.caseCode;
      html += '<div class="case-header" role="group" aria-label="Caso de trabajo">' +
        '<span class="case-label">Caso de trabajo:</span> ' +
        '<strong class="case-code" id="case-code">' + escapeHtml(code || 'Sin código de caso') + '</strong>' +
        '<button type="button" class="btn btn-secondary btn-small" id="generate-code-btn"' + (code ? ' hidden' : '') + '>Generar código de caso</button>' +
        '</div>';
    }
    if (options.showChange) {
      html += '<button type="button" class="btn btn-secondary" id="change-profile-btn">Cambiar de perfil</button>';
    }
    html += '</div></div>' +
      '<p class="demo-notice">' + DEMO_NOTICE + '</p>';
    if (options.showPreviewNotice) {
      html += '<p class="preview-notice">' + PREVIEW_NOTICE + '</p>';
    }
    html += '</header>';
    return html;
  }

  function renderFooter() {
    return '<footer class="app-footer">' +
      '<p class="motto">' + MOTTO + '</p>' +
      '<p class="scope-note">Portal estático de demostración. No almacena datos de expedientes ni sustituye a CryptPad o Prudencia.ai.</p>' +
      '</footer>';
  }

  function renderValueToolBadges(tools) {
    return (tools || []).map(function (tool) {
      return '<span class="tool-badge" data-tool="' + escapeHtml(tool) + '">' + escapeHtml(tool) + '</span>';
    }).join('');
  }

  function renderValueOverview() {
    var flow = CONTENT.VALUE_FLOW;
    if (!flow) return '';
    var stages = (flow.overviewStages || []).map(function (stage) {
      var processList = (stage.processTitles || []).map(function (title) {
        return '<li>' + escapeHtml(title) + '</li>';
      }).join('');
      return '<li class="overview-stage" data-overview-stage="' + escapeHtml(stage.id) + '">' +
        '<span class="overview-stage-number" aria-hidden="true">' + escapeHtml(stage.number) + '</span>' +
        '<h3>' + escapeHtml(stage.title) + '</h3>' +
        '<p class="overview-stage-lead">' + escapeHtml(stage.lead) + '</p>' +
        renderValueToolBadges(stage.tools) +
        '<ul class="overview-process-list">' + processList + '</ul>' +
        '</li>';
    }).join('');
    var returnStep = flow.returnStep || {};
    return '<section class="value-overview" id="value-overview" aria-labelledby="value-overview-heading">' +
      '<div class="value-overview-head">' +
      '<p class="value-section-eyebrow">' + escapeHtml(flow.overviewEyebrow) + '</p>' +
      '<h2 id="value-overview-heading">' + escapeHtml(flow.title) + '</h2>' +
      '<p class="value-overview-lead">' + escapeHtml(flow.overviewLead) + '</p>' +
      '</div>' +
      '<ol class="value-overview-stages">' + stages + '</ol>' +
      '<p class="value-overview-return"><strong>' + escapeHtml(returnStep.label) + ':</strong> ' +
      escapeHtml(returnStep.overviewLead) + ' <code>' + escapeHtml(returnStep.folder) + '</code> (' +
      escapeHtml(returnStep.tool) + ') ' + escapeHtml(returnStep.suffix) + '</p>' +
      '<p class="value-overview-close">' + escapeHtml(flow.close) + '</p>' +
      '</section>';
  }

  function renderValueFlow() {
    var flow = CONTENT.VALUE_FLOW;
    if (!flow) return '';
    var returnStep = flow.returnStep || {};
    var items = [];
    (flow.steps || []).forEach(function (step) {
      items.push('<li class="value-step" data-flow-step="' + escapeHtml(step.id) + '">' +
        '<span class="value-step-number" aria-hidden="true">' + escapeHtml(step.number) + '</span>' +
        '<span class="value-step-body">' +
        '<span class="value-step-title">' + escapeHtml(step.title) + '</span>' +
        '<span class="value-step-tools">' + renderValueToolBadges(step.tools) + '</span>' +
        '</span>' +
        '</li>');
      if (returnStep.after && step.id === returnStep.after) {
        items.push('<li class="value-return" data-flow-return="' + escapeHtml(returnStep.processId) + '">' +
          '<span class="value-return-icon" aria-hidden="true">↩</span>' +
          '<span class="value-return-text"><strong>' + escapeHtml(returnStep.label) + ':</strong> ' +
          escapeHtml(returnStep.workspaceLead) + ' <code>' + escapeHtml(returnStep.folder) + '</code> (' +
          escapeHtml(returnStep.tool) + ') ' + escapeHtml(returnStep.suffix) + '</span>' +
          '</li>');
      }
    });
    return '<section class="value-flow" id="value-flow" aria-labelledby="value-flow-heading">' +
      '<div class="value-flow-head">' +
      '<p class="value-section-eyebrow">' + escapeHtml(flow.eyebrow) + '</p>' +
      '<h2 id="value-flow-heading">' + escapeHtml(flow.title) + '</h2>' +
      '<p class="value-flow-lead">' + escapeHtml(flow.workspaceLead) + '</p>' +
      '</div>' +
      '<ol class="value-flow-list">' + items.join('') + '</ol>' +
      '<p class="value-flow-close">' + escapeHtml(flow.close) + '</p>' +
      '</section>';
  }

  function renderSelection() {
    var profiles = [
      {
        id: 'cliente', icon: 'user', title: 'Cliente',
        purpose: 'Solicita una consulta legal de forma segura y recibe el comprobante de registro en CryptPad.',
        button: 'Iniciar Solicitud de Consulta Legal'
      },
      {
        id: 'asistente', icon: 'briefcase', title: 'Asistente Legal',
        purpose: 'Organiza el expediente, ejecuta los análisis y prepara la entrega al abogado supervisor.',
        button: 'Entrar al espacio de trabajo'
      },
      {
        id: 'abogado', icon: 'scale', title: 'Abogado Supervisor',
        purpose: 'Revisa el estado y los plazos de los expedientes en las herramientas de CryptPad.',
        button: 'Revisar expedientes'
      }
    ];
    var cards = profiles.map(function (profile) {
      return '<article class="profile-card card" data-profile-card="' + profile.id + '">' +
        '<div class="profile-icon" aria-hidden="true">' + icon(profile.icon) + '</div>' +
        '<h2 class="profile-title">' + profile.title + '</h2>' +
        '<p class="profile-purpose">' + profile.purpose + '</p>' +
        '<button type="button" class="btn btn-primary" data-profile="' + profile.id + '">' + profile.button + '</button>' +
        '</article>';
    }).join('');
    return renderHeader({ showChange: false }) +
      '<main id="contenido" tabindex="-1" class="view profile-view">' +
      '<h1 tabindex="-1">¿Cómo vas a usar la suite?</h1>' +
      '<p class="view-lead">Elige el perfil con el que vas a recorrer el espacio de trabajo. La selección es una vista previa y no almacena datos.</p>' +
      '<nav class="profile-grid" aria-label="Perfiles disponibles">' + cards + '</nav>' +
      renderValueOverview() +
      '</main>' +
      renderFooter();
  }

  function renderClient() {
    return renderHeader({ showChange: true }) +
      '<main id="contenido" tabindex="-1" class="view client-view">' +
      '<h1 tabindex="-1">Solicitud de consulta legal</h1>' +
      '<section class="client-panel card" aria-label="Solicitud de consulta legal">' +
      '<p class="client-lead">Complete su solicitud en el formulario seguro. No comparta datos por otro medio.</p>' +
      '<nav class="client-actions" aria-label="Acciones de la solicitud">' +
      renderExternalAction('formulario', 'Iniciar Solicitud de Consulta Legal', 'cliente-formulario', { primary: true }) +
      '</nav>' +
      '<p class="client-note">Al enviar el formulario, CryptPad le mostrará su comprobante de registro.</p>' +
      '</section>' +
      '</main>' +
      renderFooter();
  }

  function renderSupervision() {
    var cards = [
      { key: 'kanban', title: 'Tablero Kanban de Estados', action: 'Abrir Tablero Kanban', description: 'Consulta el estado de los expedientes en el tablero configurado en CryptPad.' },
      { key: 'calendario', title: 'Calendario de Plazos', action: 'Abrir Calendario de plazos', description: 'Revisa las fechas y las alertas preventivas de plazos en el calendario de CryptPad.' },
      { key: 'borradores', title: 'Carpeta 04_Borradores_Escritos', action: 'Abrir carpeta 04_Borradores_Escritos', description: 'Accede a los borradores de escritos guardados en la carpeta de CryptPad.' }
    ];
    var cardsHtml = cards.map(function (card) {
      return '<article class="supervision-card card" data-supervision-card="' + card.key + '">' +
        '<h2>' + escapeHtml(card.title) + '</h2>' +
        '<p class="card-description">' + escapeHtml(card.description) + '</p>' +
        '<div class="tool-badges"><span class="tool-badge" data-tool="CryptPad">CryptPad</span></div>' +
        '<div class="process-actions">' + renderExternalAction(card.key, card.action, 'supervision-' + card.key, { primary: false }) + '</div>' +
        '</article>';
    }).join('');
    return renderHeader({ showChange: true, showPreviewNotice: true }) +
      '<main id="contenido" tabindex="-1" class="view supervision-view">' +
      '<h1 tabindex="-1">Supervisión de expedientes</h1>' +
      '<p class="supervision-notice">Vista de solo supervisión. La revisión y aprobación de los borradores se realizan en CryptPad y Prudencia.ai; este portal no aprueba ni notifica.</p>' +
      '<nav class="supervision-grid" aria-label="Accesos de supervisión">' + cardsHtml + '</nav>' +
      '</main>' +
      renderFooter();
  }

  function renderProcessCard(process) {
    var prompt = getPromptByProcess(process.id);
    var statusText = Core.getProcessStatusText(state.asistente, process.id);
    var statusClass = statusClassFor(statusText);
    var html = '<article class="process-card card" id="card-' + process.id + '" data-process="' + process.id + '" aria-labelledby="process-title-' + process.id + '">' +
      '<div class="card-head">' +
      '<span class="process-icon" aria-hidden="true">' + icon(PROCESS_ICONS[process.id] || 'file') + '</span>' +
      '<h3 class="process-title" id="process-title-' + process.id + '" tabindex="-1">' + escapeHtml(process.title) + '</h3>' +
      '<span class="status-pill status-' + statusClass + '">' + statusIconFor(statusClass) + '<span>' + escapeHtml(statusText) + '</span></span>' +
      '</div>' +
      '<p class="process-description">' + escapeHtml(process.description) + '</p>' +
      '<div class="tool-badges">' + process.tools.map(function (tool) {
        return '<span class="tool-badge" data-tool="' + escapeHtml(tool) + '">' + escapeHtml(tool) + '</span>';
      }).join('') + '</div>';

    if (prompt) {
      var promptStatus = prompt.status === 'validada'
        ? '<p class="prompt-status prompt-status-validated">Prompt validado</p>'
        : '<p class="prompt-status prompt-status-backup">Versión de respaldo · Pendiente de validar en Prudencia.ai</p>';
      html += promptStatus;
    }

    html += '<div class="process-actions">';
    (process.actions || []).forEach(function (action, index) {
      if (action.kind === 'link') {
        html += renderExternalAction(action.key, action.label, process.id + '-' + index, {
          primary: false
        });
      } else if (action.kind === 'prompt') {
        var isPrimary = process.id !== 'P7';
        html += '<button type="button" class="btn ' + (isPrimary ? 'btn-primary' : 'btn-secondary') + '" data-copy-prompt="' + escapeHtml(action.promptId) + '">' +
          escapeHtml(action.label) + '</button>' +
          '<span class="copy-feedback" data-prompt-feedback="' + escapeHtml(action.promptId) + '"></span>';
      }
    });
    html += '</div>';

    if (process.subfolders) {
      html += '<div class="folder-reference">' +
        '<p class="folder-title">Subcarpetas estándar de referencia:</p>' +
        '<ul class="folder-list">' + process.subfolders.map(function (folder) {
          return '<li><code>' + escapeHtml(folder) + '</code></li>';
        }).join('') + '</ul>' +
        '<p class="folder-note">Referencia de la estructura en CryptPad; el portal no crea ni modifica carpetas.</p>' +
        '</div>';
    }

    if (process.note) {
      html += '<p class="process-note">' + escapeHtml(process.note) + '</p>';
    }

    if (prompt) {
      html += '<details class="verify-details">' +
        '<summary>Qué verificar</summary>' +
        '<div class="verify-content">' +
        '<p><strong>Cuándo usarla:</strong> ' + escapeHtml(prompt.whenToUse) + '</p>' +
        '<p><strong>Salida esperada:</strong> ' + escapeHtml(prompt.expectedOutput) + '</p>' +
        '<p><strong>Puntos de verificación:</strong></p>' +
        '<ul>' + (prompt.verify || []).map(function (item) {
          return '<li>' + escapeHtml(item) + '</li>';
        }).join('') + '</ul>' +
        (prompt.status === 'respaldo' ? '<p class="respaldo-warning">Versión de respaldo: pendiente de validar en Prudencia.ai.</p>' : '') +
        '</div>' +
        '</details>' +
        '<pre class="prompt-fallback" data-prompt-fallback="' + escapeHtml(prompt.id) + '" tabindex="0" hidden></pre>';
    }

    if (process.id !== 'P7') {
      var key = process.id.toLowerCase();
      var checked = state.asistente.done[key] ? ' checked' : '';
      html += '<div class="process-progress">' +
        '<label class="progress-toggle" for="progress-' + process.id + '">' +
        '<input type="checkbox" id="progress-' + process.id + '" data-progress="' + process.id + '"' + checked + '>' +
        '<span>Hecho en esta sesión</span>' +
        '</label>' +
        '</div>';
    }

    html += '</article>';
    return html;
  }

  function renderProcessMap(counters) {
    var isDesktop = true;
    try {
      isDesktop = window.matchMedia('(min-width: 1024px)').matches;
    } catch (error) {
      isDesktop = true;
    }
    var groups = (CONTENT.STAGES || []).map(function (stage) {
      var active = stage.id === state.asistente.stage;
      var counter = counters[stage.id] || { done: 0, total: 0 };
      var items = (stage.processIds || []).map(function (processId) {
        var process = getProcessById(processId);
        if (!process) return '';
        var statusText = Core.getProcessStatusText(state.asistente, processId);
        var statusClass = statusClassFor(statusText);
        return '<li>' +
          '<button type="button" class="map-process" data-map-process="' + processId + '">' +
          '<span class="map-process-icon" aria-hidden="true">' + icon(PROCESS_ICONS[processId] || 'file') + '</span>' +
          '<span class="map-process-title">' + escapeHtml(process.title) + '</span>' +
          '<span class="map-process-status status-' + statusClass + '">' + escapeHtml(statusText) + '</span>' +
          '</button>' +
          '</li>';
      }).join('');
      return '<div class="map-group' + (active ? ' is-current' : '') + '"' + (active ? ' aria-current="true"' : '') + '>' +
        '<p class="map-stage-label">' + stage.number + '. ' + escapeHtml(stage.title) +
        (active ? ' <span class="sr-only">(etapa actual)</span>' : '') +
        ' <span class="map-counter">' + counter.done + ' de ' + counter.total + '</span></p>' +
        '<ul class="map-list">' + items + '</ul>' +
        '</div>';
    }).join('');
    return '<details class="process-map-wrap" id="process-map"' + (isDesktop ? ' open' : '') + '>' +
      '<summary>Mapa del proceso</summary>' +
      '<nav aria-label="Mapa del proceso" class="process-map">' + groups + '</nav>' +
      '</details>';
  }

  function renderStageStepper(counters) {
    var steps = (CONTENT.STAGES || []).map(function (stage) {
      var active = stage.id === state.asistente.stage;
      var counter = counters[stage.id] || { done: 0, total: 0 };
      return '<a href="' + Core.hashForStage(stage.id) + '" class="stage-step' + (active ? ' is-active' : '') + '" data-stage-link="' + stage.id + '"' + (active ? ' aria-current="step"' : '') + '>' +
        '<span class="stage-step-number" aria-hidden="true">' + stage.number + '</span>' +
        '<span class="stage-step-text"><span class="stage-step-title">' + escapeHtml(stage.title) + '</span>' +
        '<span class="stage-count">' + counter.done + ' de ' + counter.total + '</span></span>' +
        '</a>';
    }).join('');
    return '<nav class="stage-stepper" aria-label="Etapas del trabajo">' + steps + '</nav>';
  }

  function selectOptions(options, placeholder) {
    var html = '<option value="">' + escapeHtml(placeholder) + '</option>';
    (options || []).forEach(function (option) {
      html += '<option value="' + escapeHtml(option.value) + '">' + escapeHtml(option.label) + '</option>';
    });
    return html;
  }

  function renderNamingSection() {
    var options = CONTENT.NAMING_OPTIONS || { processes: [], docTypes: [], extensions: [] };
    var extensionOptions = (options.extensions || []).map(function (ext) {
      return { value: ext, label: ext };
    });
    return '<section class="naming-assistant card" id="naming-assistant" aria-labelledby="naming-heading">' +
      '<h3 id="naming-heading" tabindex="-1">Asistente de nomenclatura</h3>' +
      '<p class="section-description">Genera una propuesta normalizada de código, nombre de archivo y carpeta raíz sugerida.</p>' +
      '<form id="naming-form" novalidate autocomplete="off">' +
      '<div class="form-grid">' +
      '<div class="form-field">' +
      '<label for="naming-year">Año</label>' +
      '<input id="naming-year" name="year" type="text" inputmode="numeric" maxlength="4" autocomplete="off" data-naming-field="year" aria-describedby="naming-year-help naming-year-error">' +
      '<p class="field-help" id="naming-year-help">Año de cuatro dígitos, entre 2000 y 2100.</p>' +
      '<p class="field-error" id="naming-year-error"></p>' +
      '</div>' +
      '<div class="form-field">' +
      '<label for="naming-correlative">Correlativo</label>' +
      '<input id="naming-correlative" name="correlative" type="text" inputmode="numeric" maxlength="3" autocomplete="off" data-naming-field="correlative" aria-describedby="naming-correlative-help naming-correlative-error">' +
      '<p class="field-help" id="naming-correlative-help">Número entre 1 y 999; se mostrará con tres dígitos.</p>' +
      '<p class="field-error" id="naming-correlative-error"></p>' +
      '</div>' +
      '<div class="form-field">' +
      '<label for="naming-surname">Apellido del cliente</label>' +
      '<input id="naming-surname" name="surname" type="text" maxlength="80" autocomplete="off" data-naming-field="surname" aria-describedby="naming-surname-help naming-surname-error">' +
      '<p class="field-help" id="naming-surname-help">Se normaliza a mayúsculas sin tildes; hasta 40 caracteres.</p>' +
      '<p class="field-error" id="naming-surname-error"></p>' +
      '</div>' +
      '<div class="form-field">' +
      '<label for="naming-process">Proceso</label>' +
      '<select id="naming-process" name="process" autocomplete="off" data-naming-field="process" aria-describedby="naming-process-help naming-process-error">' +
      selectOptions(options.processes, 'Selecciona un proceso') +
      '</select>' +
      '<p class="field-help" id="naming-process-help">Elige el proceso al que pertenece el documento.</p>' +
      '<p class="field-error" id="naming-process-error"></p>' +
      '</div>' +
      '<div class="form-field">' +
      '<label for="naming-doc-type">Tipo de documento</label>' +
      '<select id="naming-doc-type" name="docType" autocomplete="off" data-naming-field="docType" aria-describedby="naming-doc-type-help naming-doc-type-error">' +
      selectOptions(options.docTypes, 'Selecciona el tipo') +
      '</select>' +
      '<p class="field-help" id="naming-doc-type-help">Elige el tipo de la lista predefinida.</p>' +
      '<p class="field-error" id="naming-doc-type-error"></p>' +
      '</div>' +
      '<div class="form-field">' +
      '<label for="naming-version">Versión</label>' +
      '<input id="naming-version" name="version" type="text" inputmode="numeric" maxlength="3" autocomplete="off" data-naming-field="version" aria-describedby="naming-version-help naming-version-error">' +
      '<p class="field-help" id="naming-version-help">Número entre 1 y 999, sin ceros a la izquierda.</p>' +
      '<p class="field-error" id="naming-version-error"></p>' +
      '</div>' +
      '<div class="form-field">' +
      '<label for="naming-extension">Extensión</label>' +
      '<select id="naming-extension" name="extension" autocomplete="off" data-naming-field="extension" aria-describedby="naming-extension-help naming-extension-error">' +
      selectOptions(extensionOptions, 'Selecciona la extensión') +
      '</select>' +
      '<p class="field-help" id="naming-extension-help">Extensión permitida: .docx o .pdf.</p>' +
      '<p class="field-error" id="naming-extension-error"></p>' +
      '</div>' +
      '</div>' +
      '<div class="naming-outputs" role="group" aria-label="Salidas de la nomenclatura">' +
      '<div class="output-item">' +
      '<span class="output-label">Código de caso</span>' +
      '<span class="naming-output" id="out-code"></span>' +
      '<button type="button" class="btn btn-secondary" id="copy-code" data-copy-naming="code" aria-disabled="true">Copiar código</button>' +
      '<span class="copy-feedback" id="copy-feedback-code"></span>' +
      '</div>' +
      '<div class="output-item">' +
      '<span class="output-label">Nombre de archivo</span>' +
      '<span class="naming-output" id="out-file"></span>' +
      '<button type="button" class="btn btn-secondary" id="copy-file" data-copy-naming="file" aria-disabled="true">Copiar nombre de archivo</button>' +
      '<span class="copy-feedback" id="copy-feedback-file"></span>' +
      '</div>' +
      '<div class="output-item">' +
      '<span class="output-label">Carpeta raíz sugerida</span>' +
      '<span class="naming-output" id="out-root"></span>' +
      '<button type="button" class="btn btn-secondary" id="copy-root" data-copy-naming="root" aria-disabled="true">Copiar carpeta sugerida</button>' +
      '<span class="copy-feedback" id="copy-feedback-root"></span>' +
      '</div>' +
      '</div>' +
      '<p id="naming-helper" class="naming-helper">Completa los datos para generar el código y el nombre.</p>' +
      '<p class="naming-registry">El código de caso oficial se genera en Prudencia.ai y se consolida en el formulario de admisión de CryptPad.</p>' +
      '<p class="naming-root-note">Referencia para CryptPad; el portal no crea carpetas.</p>' +
      '</form>' +
      '</section>';
  }

  function renderChecklistSection() {
    var checklist = state.asistente.checklist;
    var missing = Core.getMissingChecklistCount(state.asistente);
    var enabled = Core.isReadyEnabled(state.asistente) && !checklist.ready;
    var reason;
    if (checklist.ready) {
      reason = 'El caso ya está marcado como listo para abogado.';
    } else if (missing === 1) {
      reason = 'Falta 1 verificación por confirmar.';
    } else if (missing > 1) {
      reason = 'Faltan ' + missing + ' verificaciones por confirmar.';
    } else {
      reason = 'Las tres verificaciones están completas. Puedes marcar el caso como listo para abogado.';
    }
    var statusText = checklist.ready ? 'Listo para abogado' : 'Pendiente';
    var items = CHECKLIST_DEFS.map(function (def) {
      var checked = checklist[def.key] ? ' checked' : '';
      return '<div class="checklist-item">' +
        '<input type="checkbox" id="' + def.id + '" data-checklist="' + def.key + '"' + checked + '>' +
        '<label for="' + def.id + '">' + escapeHtml(def.label) + '</label>' +
        '</div>';
    }).join('');
    return '<section class="quality-checklist card" id="quality-checklist" aria-labelledby="checklist-heading">' +
      '<h3 id="checklist-heading" tabindex="-1">Control de calidad de entrega</h3>' +
      '<p class="checklist-scope">Verificación manual del Asistente Legal. El portal no comprueba documentos ni envía el expediente.</p>' +
      '<fieldset class="checklist-fieldset"><legend class="sr-only">Verificaciones de entrega</legend>' + items + '</fieldset>' +
      '<p class="ready-status" id="ready-status">Estado: ' + statusText + '</p>' +
      '<div class="checklist-actions">' +
      '<button type="button" class="btn btn-primary" id="mark-ready-btn"' + (enabled ? '' : ' aria-disabled="true"') + ' aria-describedby="mark-ready-reason">Marcar como listo para abogado</button>' +
      (checklist.ready ? '<button type="button" class="btn btn-secondary" id="revoke-ready-btn">Revocar marca</button>' : '') +
      '<button type="button" class="btn btn-secondary" id="print-checklist-btn">Imprimir checklist</button>' +
      '</div>' +
      '<p class="ready-reason" id="mark-ready-reason">' + escapeHtml(reason) + '</p>' +
      '<p class="checklist-note">La entrega, el cambio de estado oficial y la aprobación se realizan en CryptPad y Prudencia.ai.</p>' +
      '</section>';
  }

  function renderWorkspace() {
    var stage = getStageById(state.asistente.stage) || (CONTENT.STAGES && CONTENT.STAGES[0]);
    if (!stage) return '';
    var code = Core.getCaseCode(state.asistente.naming);
    var counters = Core.getStageCounters(state.asistente);
    var cards = (stage.processIds || []).map(function (processId) {
      var process = getProcessById(processId);
      return process ? renderProcessCard(process) : '';
    }).join('');
    var extra = '';
    if (stage.id === 'admision') extra = renderNamingSection();
    if (stage.id === 'entrega') extra = renderChecklistSection();
    return renderHeader({ showChange: true, showCase: true, caseCode: code, showPreviewNotice: true }) +
      '<main id="contenido" tabindex="-1" class="view workspace-view">' +
      '<h1 tabindex="-1">Espacio de trabajo</h1>' +
      '<p class="progress-help">El avance es manual y solo vive en esta sesión; no se sincroniza con CryptPad ni Prudencia.ai.</p>' +
      renderStageStepper(counters) +
      renderValueFlow() +
      '<div class="workspace-layout">' +
      renderProcessMap(counters) +
      '<section class="stage-panel" aria-labelledby="stage-heading">' +
      '<h2 id="stage-heading" tabindex="-1">' + escapeHtml(stage.title) + '</h2>' +
      '<p class="stage-description">' + escapeHtml(stage.description) + '</p>' +
      '<div class="cards-grid cards-grid--' + stage.id + '">' + cards + '</div>' +
      extra +
      '</section>' +
      '</div>' +
      '</main>' +
      renderFooter();
  }

  function paint(resolved, focus) {
    var html;
    if (resolved.view === 'perfil') html = renderSelection();
    else if (resolved.view === 'cliente') html = renderClient();
    else if (resolved.view === 'supervision') html = renderSupervision();
    else html = renderWorkspace();
    app.innerHTML = html;
    document.title = resolved.title + ' — Suite Integrada Max Software';
    if (resolved.view === 'espacio') syncNamingForm();
    applyFocus(focus);
  }

  function applyFocus(focus) {
    if (!focus) return;
    var element = null;
    if (focus.type === 'h1') element = document.querySelector('#contenido h1');
    else if (focus.type === 'stage') element = document.getElementById('stage-heading');
    else if (focus.type === 'process') element = document.getElementById('process-title-' + focus.processId);
    else if (focus.type === 'naming') element = document.getElementById('naming-year') || document.getElementById('naming-heading');
    else if (focus.type === 'id') element = document.getElementById(focus.id);
    if (element && typeof element.focus === 'function') {
      try {
        element.focus({ preventScroll: false });
      } catch (error) {
        element.focus();
      }
    }
  }

  function replaceLocationHash(hash) {
    try {
      window.history.replaceState(null, '', hash);
      return true;
    } catch (error) {
      window.location.replace(hash);
      return false;
    }
  }

  function handleLocation(options) {
    options = options || {};
    var isInitial = !!options.initial;
    var rawHash = window.location.hash || '';
    var resolved = Core.resolveRoute(state.activeProfile, rawHash);
    if (!resolved.allowed) {
      var redirectHash = resolved.redirect || '#/perfil';
      replaceLocationHash(redirectHash);
      resolved = Core.resolveRoute(state.activeProfile, redirectHash);
    }
    if (resolved.view === 'espacio') {
      state.asistente.stage = resolved.stage;
    }
    var focus = null;
    if (!isInitial) {
      if (pendingFocus) {
        focus = pendingFocus;
        pendingFocus = null;
      } else if (lastView === 'espacio' && resolved.view === 'espacio' && lastStage !== resolved.stage) {
        focus = { type: 'stage' };
      } else {
        focus = { type: 'h1' };
      }
    }
    pendingFocus = null;
    currentResolved = resolved;
    paint(resolved, focus);
    lastView = resolved.view;
    lastStage = resolved.stage;
    lastHandledHash = window.location.hash;
    hasRendered = true;
  }

  function onLocationChange() {
    if (hasRendered && window.location.hash === lastHandledHash) return;
    handleLocation({ initial: false });
  }

  function chooseProfile(profile) {
    if (!Core.PROFILE_START_HASH[profile]) return;
    state.activeProfile = profile;
    pendingFocus = { type: 'h1' };
    var target = Core.PROFILE_START_HASH[profile];
    if (profile === 'asistente') {
      target = Core.hashForStage(state.asistente.stage || 'admision');
    }
    if (window.location.hash === target) {
      handleLocation({ initial: false });
    } else {
      window.location.hash = target;
    }
  }

  function changeProfile() {
    state.activeProfile = null;
    pendingFocus = { type: 'h1' };
    if (window.location.hash === '#/perfil') {
      handleLocation({ initial: false });
    } else {
      window.location.hash = '#/perfil';
    }
  }

  function syncNamingForm() {
    var form = document.getElementById('naming-form');
    if (!form) {
      updateHeaderCaseCode();
      return;
    }
    NAMING_FIELDS.forEach(function (meta) {
      var control = document.getElementById(meta.base);
      if (control) control.value = state.asistente.naming[meta.key];
    });
    refreshNamingUI();
  }

  function updateHeaderCaseCode() {
    var code = Core.getCaseCode(state.asistente.naming);
    var codeEl = document.getElementById('case-code');
    if (codeEl) codeEl.textContent = code || 'Sin código de caso';
    var button = document.getElementById('generate-code-btn');
    if (button) {
      if (code) button.hidden = true;
      else button.hidden = false;
    }
  }

  function refreshNamingUI() {
    var result = Core.validateNamingInput(state.asistente.naming);
    var naming = state.asistente.naming;

    NAMING_FIELDS.forEach(function (meta) {
      var control = document.getElementById(meta.base);
      var errorEl = document.getElementById(meta.base + '-error');
      var hasError = !!result.errors[meta.key];
      var rawValue = naming[meta.key] === undefined || naming[meta.key] === null ? '' : String(naming[meta.key]);
      var empty = rawValue.trim() === '';
      var showError = hasError && (namingBlurred[meta.key] || !empty);
      if (errorEl) errorEl.textContent = showError ? result.errors[meta.key] : '';
      if (control) {
        if (showError) control.setAttribute('aria-invalid', 'true');
        else control.removeAttribute('aria-invalid');
      }
    });

    var codeEl = document.getElementById('out-code');
    var fileEl = document.getElementById('out-file');
    var rootEl = document.getElementById('out-root');
    var helper = document.getElementById('naming-helper');
    var copyButtons = [
      document.getElementById('copy-code'),
      document.getElementById('copy-file'),
      document.getElementById('copy-root')
    ];
    if (result.valid) {
      if (codeEl) codeEl.textContent = result.outputs.code;
      if (fileEl) fileEl.textContent = result.outputs.file;
      if (rootEl) rootEl.textContent = result.outputs.rootHint;
      if (helper) helper.hidden = true;
      copyButtons.forEach(function (btn) {
        if (btn) btn.removeAttribute('aria-disabled');
      });
    } else {
      if (codeEl) codeEl.textContent = '';
      if (fileEl) fileEl.textContent = '';
      if (rootEl) rootEl.textContent = '';
      if (helper) helper.hidden = false;
      copyButtons.forEach(function (btn) {
        if (btn) btn.setAttribute('aria-disabled', 'true');
      });
    }
    updateHeaderCaseCode();
  }

  function copyText(text) {
    return new Promise(function (resolve) {
      if (navigator.clipboard && window.isSecureContext && typeof navigator.clipboard.writeText === 'function') {
        navigator.clipboard.writeText(text).then(function () {
          resolve(true);
        }).catch(function () {
          resolve(fallbackCopy(text));
        });
        return;
      }
      resolve(fallbackCopy(text));
    });
  }

  function fallbackCopy(text) {
    var active = document.activeElement;
    var textarea = null;
    var succeeded = false;
    try {
      textarea = document.createElement('textarea');
      textarea.value = text;
      textarea.setAttribute('readonly', '');
      textarea.setAttribute('aria-hidden', 'true');
      textarea.style.position = 'fixed';
      textarea.style.top = '-1000px';
      textarea.style.left = '-1000px';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.focus();
      textarea.select();
      textarea.setSelectionRange(0, text.length);
      succeeded = document.execCommand('copy');
    } catch (error) {
      succeeded = false;
    } finally {
      if (textarea && textarea.parentNode) textarea.parentNode.removeChild(textarea);
      if (active && typeof active.focus === 'function' && document.contains(active)) {
        try { active.focus(); } catch (error) { /* sin efecto */ }
      }
    }
    return !!succeeded;
  }

  function clearNamingFeedback() {
    ['code', 'file', 'root'].forEach(function (type) {
      var el = document.getElementById('copy-feedback-' + type);
      if (el) el.textContent = '';
    });
  }

  function handleNamingCopy(button) {
    var type = button.getAttribute('data-copy-naming');
    var result = Core.validateNamingInput(state.asistente.naming);
    if (!result.valid) {
      announce('Completa los datos para generar el código y el nombre antes de copiar.');
      return;
    }
    var value = type === 'code' ? result.outputs.code : (type === 'file' ? result.outputs.file : result.outputs.rootHint);
    var label = type === 'code' ? 'Código de caso' : (type === 'file' ? 'Nombre de archivo' : 'Carpeta raíz sugerida');
    var feedback = document.getElementById('copy-feedback-' + type);
    copyText(value).then(function (ok) {
      if (ok) {
        if (feedback) feedback.textContent = 'Copiado.';
        announce(label + ' copiado correctamente.');
      } else {
        if (feedback) feedback.textContent = 'No se pudo copiar automáticamente. Selecciona la salida para copiarla manualmente.';
        announce('No se pudo copiar automáticamente. Selecciona la salida para copiarla manualmente.');
      }
    });
  }

  function handlePromptCopy(button) {
    var promptId = button.getAttribute('data-copy-prompt');
    var prompt = getPromptById(promptId);
    if (!prompt) return;
    var feedback = document.querySelector('[data-prompt-feedback="' + promptId + '"]');
    var fallback = document.querySelector('[data-prompt-fallback="' + promptId + '"]');
    copyText(prompt.text).then(function (ok) {
      if (ok) {
        if (feedback) feedback.textContent = 'Prompt copiado.';
        announce('Prompt «' + prompt.title + '» copiado correctamente.');
      } else {
        if (feedback) feedback.textContent = 'No se pudo copiar automáticamente. Copia manualmente el texto del prompt.';
        if (fallback) {
          fallback.textContent = prompt.text;
          fallback.hidden = false;
        }
        announce('No se pudo copiar el prompt automáticamente. El texto completo está visible para copiarlo manualmente.');
      }
    });
  }

  function buildPrintSheet() {
    var sheet = document.getElementById('print-sheet');
    if (!sheet) return;
    while (sheet.firstChild) sheet.removeChild(sheet.firstChild);

    function add(tag, className, text) {
      var el = document.createElement(tag);
      if (className) el.className = className;
      if (text !== undefined && text !== null) el.textContent = text;
      sheet.appendChild(el);
      return el;
    }

    var brand = add('div', 'print-brand');
    var logo = document.createElement('img');
    logo.src = './assets/logo.svg';
    logo.alt = '';
    logo.width = 40;
    logo.height = 40;
    logo.className = 'print-logo';
    brand.appendChild(logo);
    var brandName = document.createElement('span');
    brandName.textContent = APP_NAME;
    brand.appendChild(brandName);

    add('p', 'print-title', 'Control de calidad de entrega');
    var code = Core.getCaseCode(state.asistente.naming);
    add('p', 'print-case', 'Caso de trabajo: ' + (code || 'Sin código de caso'));

    var list = document.createElement('ul');
    list.className = 'print-checklist';
    CHECKLIST_DEFS.forEach(function (def) {
      var item = document.createElement('li');
      var checked = !!state.asistente.checklist[def.key];
      item.textContent = (checked ? '☑ Marcada' : '☐ Sin marcar') + ' — ' + def.label;
      list.appendChild(item);
    });
    sheet.appendChild(list);

    var ready = Core.isReadyForLawyer(state.asistente);
    add('p', 'print-status', 'Estado: ' + (ready ? 'Listo para abogado' : 'Pendiente'));
    add('p', 'print-note', 'Este documento de control de la sesión no sustituye el reporte oficial de entrega ni la aprobación del abogado supervisor.');
    add('p', 'print-motto', MOTTO);
    add('p', 'print-scope', DEMO_NOTICE);
  }

  function handlePrint() {
    buildPrintSheet();
    var active = document.activeElement;
    try {
      window.print();
    } finally {
      if (active && typeof active.focus === 'function' && document.contains(active)) {
        try { active.focus(); } catch (error) { /* sin efecto */ }
      }
    }
  }

  function handleNamingFieldInput(element) {
    var field = element.getAttribute('data-naming-field');
    if (!field) return;
    state.asistente.naming[field] = element.value;
    clearNamingFeedback();
    refreshNamingUI();
  }

  function findButtonReason(button) {
    var reasonId = button.getAttribute('data-unavailable-reason');
    if (reasonId) {
      var reasonEl = document.getElementById(reasonId);
      if (reasonEl) return reasonEl.textContent;
    }
    return 'Esta acción no está disponible mientras falten verificaciones por confirmar.';
  }

  app.addEventListener('click', function (event) {
    var target = event.target;
    if (!target || typeof target.closest !== 'function') return;

    var unavailable = target.closest('button[data-unavailable-reason]');
    if (unavailable && unavailable.getAttribute('aria-disabled') === 'true') {
      event.preventDefault();
      announce(findButtonReason(unavailable));
      return;
    }

    var profileButton = target.closest('[data-profile]');
    if (profileButton) {
      event.preventDefault();
      chooseProfile(profileButton.getAttribute('data-profile'));
      return;
    }

    if (target.closest('#change-profile-btn')) {
      event.preventDefault();
      changeProfile();
      return;
    }

    var stageLink = target.closest('[data-stage-link]');
    if (stageLink) {
      var stage = stageLink.getAttribute('data-stage-link');
      pendingFocus = { type: 'stage' };
      if (window.location.hash === Core.hashForStage(stage)) {
        event.preventDefault();
        handleLocation({ initial: false });
      }
      return;
    }

    var mapButton = target.closest('[data-map-process]');
    if (mapButton) {
      event.preventDefault();
      var processId = mapButton.getAttribute('data-map-process');
      var process = getProcessById(processId);
      if (!process) return;
      var targetHash = Core.hashForStage(process.stage);
      pendingFocus = { type: 'process', processId: processId };
      if (window.location.hash === targetHash) {
        state.asistente.stage = process.stage;
        var sameHashFocus = pendingFocus;
        pendingFocus = null;
        paint(currentResolved, sameHashFocus);
      } else {
        window.location.hash = targetHash;
      }
      return;
    }

    if (target.closest('#generate-code-btn')) {
      event.preventDefault();
      pendingFocus = { type: 'naming' };
      var admissionHash = '#/espacio/admision';
      if (window.location.hash === admissionHash) {
        state.asistente.stage = 'admision';
        var namingFocus = pendingFocus;
        pendingFocus = null;
        paint(currentResolved, namingFocus);
      } else {
        window.location.hash = admissionHash;
      }
      return;
    }

    var copyNamingButton = target.closest('[data-copy-naming]');
    if (copyNamingButton) {
      event.preventDefault();
      handleNamingCopy(copyNamingButton);
      return;
    }

    var copyPromptButton = target.closest('[data-copy-prompt]');
    if (copyPromptButton) {
      event.preventDefault();
      handlePromptCopy(copyPromptButton);
      return;
    }

    if (target.closest('#mark-ready-btn')) {
      event.preventDefault();
      var markButton = target.closest('#mark-ready-btn');
      if (markButton.getAttribute('aria-disabled') === 'true') {
        var reasonEl = document.getElementById('mark-ready-reason');
        announce(reasonEl ? reasonEl.textContent : 'Aún faltan verificaciones por confirmar.');
        return;
      }
      state.asistente = Core.markReady(state.asistente);
      announce('Caso marcado como listo para abogado. Esta marca es de control de la sesión y no notifica ni modifica las herramientas externas.');
      paint(currentResolved, { type: 'id', id: 'mark-ready-btn' });
      return;
    }

    if (target.closest('#revoke-ready-btn')) {
      event.preventDefault();
      state.asistente = Core.revokeReady(state.asistente);
      announce('Marca «Listo para abogado» revocada. Las casillas de verificación se conservan.');
      paint(currentResolved, { type: 'id', id: 'mark-ready-btn' });
      return;
    }

    if (target.closest('#print-checklist-btn')) {
      event.preventDefault();
      handlePrint();
      return;
    }
  });

  app.addEventListener('keydown', function (event) {
    if (event.key !== 'Enter' && event.key !== ' ') return;
    var target = event.target;
    if (!target || typeof target.closest !== 'function') return;
    var unavailable = target.closest('button[data-unavailable-reason]');
    if (unavailable && unavailable.getAttribute('aria-disabled') === 'true') {
      event.preventDefault();
      announce(findButtonReason(unavailable));
      return;
    }
    if (target.closest('#mark-ready-btn')) {
      var markButton = target.closest('#mark-ready-btn');
      if (markButton.getAttribute('aria-disabled') === 'true') {
        event.preventDefault();
        var reasonEl = document.getElementById('mark-ready-reason');
        announce(reasonEl ? reasonEl.textContent : 'Aún faltan verificaciones por confirmar.');
      }
    }
  });

  app.addEventListener('change', function (event) {
    var target = event.target;
    if (!target || typeof target.closest !== 'function') return;

    var progress = target.closest('input[data-progress]');
    if (progress) {
      var processId = progress.getAttribute('data-progress');
      state.asistente = Core.toggleProcess(state.asistente, processId);
      var status = Core.isProcessDone(state.asistente, processId) ? 'Hecho en esta sesión' : 'Pendiente';
      announce('Proceso marcado como ' + status + '.');
      paint(currentResolved, { type: 'id', id: progress.id });
      return;
    }

    var checklist = target.closest('input[data-checklist]');
    if (checklist) {
      var item = checklist.getAttribute('data-checklist');
      var wasReady = Core.isReadyForLawyer(state.asistente);
      state.asistente = Core.setChecklistItem(state.asistente, item, checklist.checked);
      if (wasReady && !Core.isReadyForLawyer(state.asistente)) {
        announce('Marca «Listo para abogado» revocada porque se desmarcó una verificación.');
      } else if (checklist.checked) {
        announce('Verificación marcada.');
      } else {
        announce('Verificación desmarcada.');
      }
      paint(currentResolved, { type: 'id', id: checklist.id });
      return;
    }

    var namingField = target.closest('[data-naming-field]');
    if (namingField) {
      handleNamingFieldInput(namingField);
    }
  });

  app.addEventListener('input', function (event) {
    var target = event.target;
    if (!target || typeof target.closest !== 'function') return;
    var namingField = target.closest('[data-naming-field]');
    if (namingField) handleNamingFieldInput(namingField);
  });

  app.addEventListener('focusout', function (event) {
    var target = event.target;
    if (!target || typeof target.closest !== 'function') return;
    var namingField = target.closest('[data-naming-field]');
    if (namingField) {
      var field = namingField.getAttribute('data-naming-field');
      namingBlurred[field] = true;
      refreshNamingUI();
    }
  });

  app.addEventListener('submit', function (event) {
    if (event.target && event.target.id === 'naming-form') {
      event.preventDefault();
      NAMING_FIELDS.forEach(function (meta) { namingBlurred[meta.key] = true; });
      refreshNamingUI();
      var result = Core.validateNamingInput(state.asistente.naming);
      if (!result.valid) {
        announce('Revisa los campos marcados para generar la nomenclatura.');
      }
    }
  });

  var skipLink = document.querySelector('.skip-link');
  if (skipLink) {
    skipLink.addEventListener('click', function (event) {
      event.preventDefault();
      var main = document.getElementById('contenido');
      if (main) {
        main.focus();
        if (typeof main.scrollIntoView === 'function') main.scrollIntoView();
      }
    });
  }

  window.addEventListener('hashchange', onLocationChange);
  window.addEventListener('popstate', onLocationChange);

  handleLocation({ initial: true });
})();
