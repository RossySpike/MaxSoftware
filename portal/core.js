/*
 * Lógica pura del Hub de Aplicaciones Max Software.
 * Funciona como script clásico en el navegador (window.MaxHubCore)
 * y como módulo CommonJS para las pruebas unitarias.
 */
(function (root) {
  'use strict';

  var PROCESS_KEYS = ['p1', 'p2', 'p3', 'p4', 'p5', 'p6'];
  var PROCESS_ID_TO_KEY = {
    P1: 'p1', P2: 'p2', P3: 'p3', P4: 'p4', P5: 'p5', P6: 'p6', P7: 'p7'
  };
  var PROCESS_IDS = ['P1', 'P2', 'P3', 'P4', 'P5', 'P6', 'P7'];
  var DOC_TYPES = ['Acta', 'Ficha', 'Cronologia', 'Resumen', 'Contrato', 'BorradorEscrito', 'Reporte', 'Indice'];
  var EXTENSIONS = ['.docx', '.pdf'];
  var CHECKLIST_ITEMS = ['citations', 'format', 'index'];
  var STAGE_IDS = ['admision', 'analisis', 'entrega'];

  var ROUTES = {
    '#/perfil': { view: 'perfil', profile: null, stage: null, title: 'Selección de perfil' },
    '#/cliente': { view: 'cliente', profile: 'cliente', stage: null, title: 'Solicitud de consulta legal' },
    '#/espacio/admision': { view: 'espacio', profile: 'asistente', stage: 'admision', title: 'Admisión y Expediente' },
    '#/espacio/analisis': { view: 'espacio', profile: 'asistente', stage: 'analisis', title: 'Análisis Jurídico IA' },
    '#/espacio/entrega': { view: 'espacio', profile: 'asistente', stage: 'entrega', title: 'Control y Entrega' },
    '#/supervision': { view: 'supervision', profile: 'abogado', stage: null, title: 'Supervisión de expedientes' }
  };

  var PROFILE_START_HASH = {
    cliente: '#/cliente',
    asistente: '#/espacio/admision',
    abogado: '#/supervision'
  };

  function currentYear() {
    return String(new Date().getFullYear());
  }

  function createInitialState(year) {
    var y = (year === undefined || year === null) ? currentYear() : String(year);
    return {
      activeProfile: null,
      asistente: {
        stage: 'admision',
        done: { p1: false, p2: false, p3: false, p4: false, p5: false, p6: false },
        naming: {
          year: y,
          correlative: '',
          surname: '',
          process: '',
          docType: '',
          version: '1',
          extension: ''
        },
        checklist: {
          citations: false,
          format: false,
          index: false,
          ready: false
        }
      }
    };
  }

  function normalizeHash(rawHash) {
    if (typeof rawHash !== 'string') return '';
    var hash = rawHash.trim();
    if (hash === '') return '';
    if (hash.charAt(0) === '/') hash = '#' + hash;
    return hash;
  }

  function selectionRoute() {
    return {
      allowed: true,
      hash: '#/perfil',
      view: 'perfil',
      profile: null,
      stage: null,
      title: ROUTES['#/perfil'].title
    };
  }

  function resolveRoute(activeProfile, rawHash) {
    var hash = normalizeHash(rawHash);

    if (hash === '#/perfil') {
      return selectionRoute();
    }

    var route = ROUTES[hash];
    if (!route) {
      var fallback = selectionRoute();
      fallback.allowed = false;
      fallback.redirect = '#/perfil';
      return fallback;
    }

    if (route.profile !== activeProfile) {
      var denied = selectionRoute();
      denied.allowed = false;
      denied.redirect = '#/perfil';
      return denied;
    }

    return {
      allowed: true,
      hash: hash,
      view: route.view,
      profile: route.profile,
      stage: route.stage,
      title: route.title
    };
  }

  function hashForStage(stage) {
    if (STAGE_IDS.indexOf(stage) === -1) return '#/espacio/admision';
    return '#/espacio/' + stage;
  }

  function validateDestination(value) {
    if (typeof value !== 'string') {
      return { ok: false, reason: 'invalid' };
    }
    var trimmed = value.trim();
    if (trimmed === '') {
      return { ok: false, reason: 'missing' };
    }
    if (trimmed.length > 2048) {
      return { ok: false, reason: 'invalid' };
    }
    var parsed;
    try {
      parsed = new URL(trimmed);
    } catch (error) {
      return { ok: false, reason: 'invalid' };
    }
    if (parsed.protocol !== 'https:') {
      return { ok: false, reason: 'insecure' };
    }
    if (!parsed.hostname || parsed.username !== '' || parsed.password !== '') {
      return { ok: false, reason: 'invalid' };
    }
    return { ok: true, url: trimmed };
  }

  function resolveDestination(config, key) {
    var safeConfig = (config && typeof config === 'object') ? config : {};
    if (safeConfig[key] === undefined) {
      return { ok: false, reason: 'missing' };
    }
    return validateDestination(safeConfig[key]);
  }

  function normalizeSurname(raw) {
    if (typeof raw !== 'string') return '';
    return raw
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toUpperCase()
      .replace(/[^A-Z0-9]+/g, '_')
      .replace(/^_+|_+$/g, '');
  }

  function validateNamingInput(input) {
    var data = (input && typeof input === 'object') ? input : {};
    var errors = {};

    var yearRaw = data.year === undefined || data.year === null ? '' : String(data.year).trim();
    if (!/^\d{4}$/.test(yearRaw) || Number(yearRaw) < 2000 || Number(yearRaw) > 2100) {
      errors.year = 'Introduce un año de cuatro dígitos entre 2000 y 2100.';
    }

    var corrRaw = data.correlative === undefined || data.correlative === null ? '' : String(data.correlative).trim();
    if (!/^\d{1,3}$/.test(corrRaw) || Number(corrRaw) < 1 || Number(corrRaw) > 999) {
      errors.correlative = 'Introduce un número correlativo entre 1 y 999, con uno a tres dígitos.';
    }

    var surnameRaw = data.surname === undefined || data.surname === null ? '' : String(data.surname);
    var normalizedSurname = normalizeSurname(surnameRaw);
    if (normalizedSurname.length === 0) {
      errors.surname = 'Introduce el apellido del cliente con al menos una letra o número.';
    } else if (normalizedSurname.length > 40) {
      errors.surname = 'El apellido normalizado no puede superar 40 caracteres.';
    }

    var process = data.process === undefined || data.process === null ? '' : String(data.process);
    if (PROCESS_IDS.indexOf(process) === -1) {
      errors.process = 'Selecciona un proceso válido de la lista.';
    }

    var docType = data.docType === undefined || data.docType === null ? '' : String(data.docType);
    if (DOC_TYPES.indexOf(docType) === -1) {
      errors.docType = 'Selecciona un tipo de documento válido de la lista.';
    }

    var versionRaw = data.version === undefined || data.version === null ? '' : String(data.version).trim();
    if (!/^\d{1,3}$/.test(versionRaw) || Number(versionRaw) < 1 || Number(versionRaw) > 999) {
      errors.version = 'Introduce una versión entre 1 y 999, con uno a tres dígitos.';
    }

    var extension = data.extension === undefined || data.extension === null ? '' : String(data.extension);
    if (EXTENSIONS.indexOf(extension) === -1) {
      errors.extension = 'Selecciona una extensión válida: .docx o .pdf.';
    }

    var valid = Object.keys(errors).length === 0;
    var outputs = null;
    if (valid) {
      var year = Number(yearRaw);
      var correlative = Number(corrRaw);
      var version = Number(versionRaw);
      var code = 'EXP-' + year + '-' + String(correlative).padStart(3, '0');
      outputs = {
        code: code,
        file: code + '_' + process + '_' + docType + '_v' + version + extension,
        rootHint: code + ' - ' + normalizedSurname
      };
    }

    return {
      valid: valid,
      errors: errors,
      normalizedSurname: normalizedSurname,
      outputs: outputs
    };
  }

  function getCaseCode(naming) {
    var result = validateNamingInput(naming);
    return result.valid ? result.outputs.code : null;
  }

  function processKey(processId) {
    if (typeof processId !== 'string') return null;
    var upper = processId.toUpperCase();
    if (PROCESS_ID_TO_KEY[upper] && upper !== 'P7') {
      return PROCESS_ID_TO_KEY[upper];
    }
    if (PROCESS_KEYS.indexOf(processId.toLowerCase()) !== -1) {
      return processId.toLowerCase();
    }
    return null;
  }

  function cloneAssistant(asistente) {
    var source = asistente || {};
    var done = source.done || {};
    var naming = source.naming || {};
    var checklist = source.checklist || {};
    return {
      stage: source.stage || 'admision',
      done: {
        p1: !!done.p1, p2: !!done.p2, p3: !!done.p3, p4: !!done.p4,
        p5: !!done.p5, p6: !!done.p6
      },
      naming: {
        year: naming.year === undefined ? '' : naming.year,
        correlative: naming.correlative === undefined ? '' : naming.correlative,
        surname: naming.surname === undefined ? '' : naming.surname,
        process: naming.process === undefined ? '' : naming.process,
        docType: naming.docType === undefined ? '' : naming.docType,
        version: naming.version === undefined ? '' : naming.version,
        extension: naming.extension === undefined ? '' : naming.extension
      },
      checklist: {
        citations: !!checklist.citations,
        format: !!checklist.format,
        index: !!checklist.index,
        ready: !!checklist.ready
      }
    };
  }

  function toggleProcess(asistente, processId) {
    var key = processKey(processId);
    var next = cloneAssistant(asistente);
    if (!key) return next;
    next.done[key] = !next.done[key];
    return next;
  }

  function isProcessDone(asistente, processId) {
    if (!asistente || !asistente.done) return false;
    var key = processKey(processId);
    if (!key) return false;
    return !!asistente.done[key];
  }

  function isReadyEnabled(asistente) {
    var c = (asistente && asistente.checklist) ? asistente.checklist : {};
    return !!(c.citations && c.format && c.index);
  }

  function getMissingChecklistCount(asistente) {
    var c = (asistente && asistente.checklist) ? asistente.checklist : {};
    var count = 0;
    CHECKLIST_ITEMS.forEach(function (item) {
      if (!c[item]) count += 1;
    });
    return count;
  }

  function isReadyForLawyer(asistente) {
    return !!(asistente && asistente.checklist && asistente.checklist.ready);
  }

  function getP7Status(asistente) {
    return isReadyForLawyer(asistente) ? 'Listo para abogado' : 'Pendiente';
  }

  function getProcessStatusText(asistente, processId) {
    if (processId === 'P7' || processId === 'p7') {
      return getP7Status(asistente);
    }
    return isProcessDone(asistente, processId) ? 'Hecho' : 'Pendiente';
  }

  function setChecklistItem(asistente, item, checked) {
    var next = cloneAssistant(asistente);
    if (CHECKLIST_ITEMS.indexOf(item) === -1) return next;
    next.checklist[item] = !!checked;
    if (!next.checklist[item] && next.checklist.ready) {
      next.checklist.ready = false;
    }
    return next;
  }

  function markReady(asistente) {
    var next = cloneAssistant(asistente);
    if (isReadyEnabled(next) && !next.checklist.ready) {
      next.checklist.ready = true;
    }
    return next;
  }

  function revokeReady(asistente) {
    var next = cloneAssistant(asistente);
    next.checklist.ready = false;
    return next;
  }

  function getStageCounters(asistente) {
    var done = (asistente && asistente.done) ? asistente.done : {};
    return {
      admision: { done: (done.p5 ? 1 : 0) + (done.p6 ? 1 : 0), total: 2 },
      analisis: {
        done: (done.p1 ? 1 : 0) + (done.p2 ? 1 : 0) + (done.p3 ? 1 : 0) + (done.p4 ? 1 : 0),
        total: 4
      },
      entrega: { done: isReadyForLawyer(asistente) ? 1 : 0, total: 1 }
    };
  }

  var api = {
    ROUTES: ROUTES,
    PROFILE_START_HASH: PROFILE_START_HASH,
    STAGE_IDS: STAGE_IDS,
    PROCESS_IDS: PROCESS_IDS,
    PROCESS_KEYS: PROCESS_KEYS,
    DOC_TYPES: DOC_TYPES,
    EXTENSIONS: EXTENSIONS,
    CHECKLIST_ITEMS: CHECKLIST_ITEMS,
    createInitialState: createInitialState,
    normalizeHash: normalizeHash,
    resolveRoute: resolveRoute,
    hashForStage: hashForStage,
    validateDestination: validateDestination,
    resolveDestination: resolveDestination,
    normalizeSurname: normalizeSurname,
    validateNamingInput: validateNamingInput,
    getCaseCode: getCaseCode,
    toggleProcess: toggleProcess,
    isProcessDone: isProcessDone,
    isReadyEnabled: isReadyEnabled,
    getMissingChecklistCount: getMissingChecklistCount,
    isReadyForLawyer: isReadyForLawyer,
    getP7Status: getP7Status,
    getProcessStatusText: getProcessStatusText,
    setChecklistItem: setChecklistItem,
    markReady: markReady,
    revokeReady: revokeReady,
    getStageCounters: getStageCounters
  };

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = api;
  }
  if (root) {
    root.MaxHubCore = api;
  }
})(typeof window !== 'undefined' ? window : null);
