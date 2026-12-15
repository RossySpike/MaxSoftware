'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const Core = require('../portal/core.js');
const Content = require('../portal/content.js');

const ROOT = path.resolve(__dirname, '..');
const PORTAL = path.join(ROOT, 'portal');

function readPortal(file) {
  return fs.readFileSync(path.join(PORTAL, file), 'utf8');
}

test('estado inicial: limpio, sin perfil y con estructura en memoria', () => {
  const state = Core.createInitialState('2026');
  assert.equal(state.activeProfile, null);
  assert.equal(state.asistente.stage, 'admision');
  assert.deepEqual(state.asistente.done, { p1: false, p2: false, p3: false, p4: false, p5: false, p6: false });
  assert.deepEqual(state.asistente.checklist, { citations: false, format: false, index: false, ready: false });
  assert.equal(state.asistente.naming.year, '2026');
  assert.equal(state.asistente.naming.version, '1');
  assert.equal(state.asistente.naming.correlative, '');
  assert.equal(state.asistente.naming.surname, '');
  assert.equal(state.asistente.naming.process, '');
  assert.equal(state.asistente.naming.docType, '');
  assert.equal(state.asistente.naming.extension, '');

  const other = Core.createInitialState('2026');
  assert.notEqual(state, other);
  state.asistente.done.p1 = true;
  assert.equal(other.asistente.done.p1, false);
});

test('rutas: matriz de acceso por perfil y redirección a selección', () => {
  const perfil = Core.resolveRoute(null, '#/perfil');
  assert.equal(perfil.allowed, true);
  assert.equal(perfil.view, 'perfil');

  const sinPerfil = Core.resolveRoute(null, '#/cliente');
  assert.equal(sinPerfil.allowed, false);
  assert.equal(sinPerfil.redirect, '#/perfil');
  assert.equal(sinPerfil.view, 'perfil');

  assert.equal(Core.resolveRoute('cliente', '#/cliente').view, 'cliente');
  assert.equal(Core.resolveRoute('asistente', '#/espacio/admision').view, 'espacio');
  assert.equal(Core.resolveRoute('asistente', '#/espacio/admision').stage, 'admision');
  assert.equal(Core.resolveRoute('asistente', '#/espacio/analisis').stage, 'analisis');
  assert.equal(Core.resolveRoute('asistente', '#/espacio/entrega').stage, 'entrega');
  assert.equal(Core.resolveRoute('abogado', '#/supervision').view, 'supervision');

  const cruzado = Core.resolveRoute('asistente', '#/cliente');
  assert.equal(cruzado.allowed, false);
  assert.equal(cruzado.redirect, '#/perfil');
  assert.equal(Core.resolveRoute('abogado', '#/espacio/analisis').allowed, false);

  assert.equal(Core.resolveRoute(null, '').allowed, false);
  assert.equal(Core.resolveRoute(null, '#/desconocido').allowed, false);
  assert.equal(Core.resolveRoute('asistente', '#/espacio/otra').allowed, false);
  assert.equal(Core.resolveRoute('asistente', '#/perfil').allowed, true);

  assert.equal(Core.hashForStage('admision'), '#/espacio/admision');
  assert.equal(Core.hashForStage('analisis'), '#/espacio/analisis');
  assert.equal(Core.hashForStage('entrega'), '#/espacio/entrega');
  assert.equal(Core.hashForStage('otra'), '#/espacio/admision');
});

test('destinos: solo HTTPS absoluto, sin credenciales y con longitud limitada', () => {
  assert.deepEqual(Core.validateDestination('  https://docs.example.test/espacio  '), {
    ok: true,
    url: 'https://docs.example.test/espacio'
  });
  assert.deepEqual(Core.validateDestination('http://docs.example.test/'), { ok: false, reason: 'insecure' });
  assert.deepEqual(Core.validateDestination('javascript:alert(1)'), { ok: false, reason: 'insecure' });
  assert.deepEqual(Core.validateDestination('data:text/html,hola'), { ok: false, reason: 'insecure' });
  assert.deepEqual(Core.validateDestination('/relativa'), { ok: false, reason: 'invalid' });
  assert.deepEqual(Core.validateDestination('texto sin formato'), { ok: false, reason: 'invalid' });
  assert.deepEqual(Core.validateDestination('https://usuario:clave@example.test/'), { ok: false, reason: 'invalid' });
  assert.deepEqual(Core.validateDestination('https://usuario@example.test/'), { ok: false, reason: 'invalid' });
  assert.deepEqual(Core.validateDestination(''), { ok: false, reason: 'missing' });
  assert.deepEqual(Core.validateDestination('   '), { ok: false, reason: 'missing' });
  assert.deepEqual(Core.validateDestination(123), { ok: false, reason: 'invalid' });
  assert.deepEqual(Core.validateDestination(null), { ok: false, reason: 'invalid' });
  assert.deepEqual(Core.validateDestination('https://example.test/' + 'a'.repeat(2040)), { ok: false, reason: 'invalid' });

  assert.deepEqual(Core.resolveDestination({}, 'carpeta'), { ok: false, reason: 'missing' });
  assert.deepEqual(Core.resolveDestination(null, 'carpeta'), { ok: false, reason: 'missing' });
  assert.deepEqual(Core.resolveDestination(undefined, 'carpeta'), { ok: false, reason: 'missing' });
  assert.equal(Core.resolveDestination({ carpeta: 'https://cryptpad.example.test/drive' }, 'carpeta').ok, true);
});

test('apellido: normalización ASCII, separadores, tildes y eñe', () => {
  assert.equal(Core.normalizeSurname('Gómez'), 'GOMEZ');
  assert.equal(Core.normalizeSurname('  de la Cruz-Núñez  '), 'DE_LA_CRUZ_NUNEZ');
  assert.equal(Core.normalizeSurname('Peña 2°'), 'PENA_2');
  assert.equal(Core.normalizeSurname('___'), '');
  assert.equal(Core.normalizeSurname(''), '');
  assert.equal(Core.normalizeSurname(null), '');
  assert.equal(Core.normalizeSurname('a'.repeat(40)), 'A'.repeat(40));
});

test('nomenclatura: ejemplo canónico y tres salidas derivadas', () => {
  const result = Core.validateNamingInput({
    year: '2026', correlative: '1', surname: 'Gómez',
    process: 'P4', docType: 'BorradorEscrito', version: '1', extension: '.docx'
  });
  assert.equal(result.valid, true);
  assert.deepEqual(result.errors, {});
  assert.equal(result.normalizedSurname, 'GOMEZ');
  assert.deepEqual(result.outputs, {
    code: 'EXP-2026-001',
    file: 'EXP-2026-001_P4_BorradorEscrito_v1.docx',
    rootHint: 'EXP-2026-001 - GOMEZ'
  });
  assert.equal(Core.getCaseCode({
    year: '2026', correlative: '1', surname: 'Gómez',
    process: 'P4', docType: 'BorradorEscrito', version: '1', extension: '.docx'
  }), 'EXP-2026-001');
});

test('nomenclatura: normalización de apellidos y versión sin ceros a la izquierda', () => {
  const result = Core.validateNamingInput({
    year: '2026', correlative: '7', surname: '  de la Cruz-Núñez  ',
    process: 'P2', docType: 'Cronologia', version: '02', extension: '.pdf'
  });
  assert.equal(result.valid, true);
  assert.equal(result.outputs.code, 'EXP-2026-007');
  assert.equal(result.outputs.file, 'EXP-2026-007_P2_Cronologia_v2.pdf');
  assert.equal(result.outputs.rootHint, 'EXP-2026-007 - DE_LA_CRUZ_NUNEZ');
});

test('nomenclatura: límites numéricos y entradas inválidas', () => {
  const max = Core.validateNamingInput({
    year: '2100', correlative: '999', surname: 'Gómez',
    process: 'P7', docType: 'Reporte', version: '999', extension: '.docx'
  });
  assert.equal(max.valid, true);
  assert.equal(max.outputs.code, 'EXP-2100-999');
  assert.equal(max.outputs.file, 'EXP-2100-999_P7_Reporte_v999.docx');

  const min = Core.validateNamingInput({
    year: '2000', correlative: '1', surname: 'A',
    process: 'P1', docType: 'Acta', version: '1', extension: '.pdf'
  });
  assert.equal(min.valid, true);
  assert.equal(min.outputs.code, 'EXP-2000-001');
  assert.equal(min.outputs.file, 'EXP-2000-001_P1_Acta_v1.pdf');

  const invalid = Core.validateNamingInput({
    year: '1999', correlative: '1000', surname: '***',
    process: 'P8', docType: 'Otro', version: '0', extension: '.doc'
  });
  assert.equal(invalid.valid, false);
  assert.equal(invalid.outputs, null);
  ['year', 'correlative', 'surname', 'process', 'docType', 'version', 'extension'].forEach((field) => {
    assert.ok(invalid.errors[field], 'falta el error de ' + field);
  });

  assert.equal(Core.validateNamingInput({
    year: '2026-1', correlative: 'abc', surname: 'Gómez',
    process: 'P1', docType: 'Acta', version: '1', extension: '.pdf'
  }).valid, false);

  assert.equal(Core.getCaseCode({ year: '', correlative: '', surname: '', process: '', docType: '', version: '', extension: '' }), null);
});

test('nomenclatura: apellido largo y apellido con intento de inyección', () => {
  const longSurname = Core.validateNamingInput({
    year: '2026', correlative: '1', surname: 'a'.repeat(41),
    process: 'P1', docType: 'Acta', version: '1', extension: '.pdf'
  });
  assert.equal(longSurname.valid, false);
  assert.ok(longSurname.errors.surname);

  const hostile = Core.validateNamingInput({
    year: '2026', correlative: '1', surname: '<img src=x onerror=alert(1)>',
    process: 'P1', docType: 'Acta', version: '1', extension: '.pdf'
  });
  assert.equal(hostile.valid, true);
  assert.match(hostile.outputs.rootHint, /^EXP-2026-001 - [A-Z0-9_]+$/);
  assert.equal(hostile.outputs.rootHint.includes('<'), false);
  assert.equal(hostile.outputs.rootHint.includes('>'), false);
});

test('progreso: marcar, desmarcar, estado derivado y contadores por etapa', () => {
  let asistente = Core.createInitialState('2026').asistente;
  assert.deepEqual(Core.getStageCounters(asistente), {
    admision: { done: 0, total: 2 },
    analisis: { done: 0, total: 4 },
    entrega: { done: 0, total: 1 }
  });
  assert.equal(Core.getProcessStatusText(asistente, 'P2'), 'Pendiente');
  assert.equal(Core.getProcessStatusText(asistente, 'P7'), 'Pendiente');

  const afterP2 = Core.toggleProcess(asistente, 'P2');
  assert.notEqual(afterP2, asistente);
  assert.equal(asistente.done.p2, false);
  assert.equal(Core.isProcessDone(afterP2, 'P2'), true);
  assert.equal(Core.getProcessStatusText(afterP2, 'P2'), 'Hecho');
  assert.equal(Core.getStageCounters(afterP2).analisis.done, 1);

  const afterP5 = Core.toggleProcess(afterP2, 'p5');
  const afterP6 = Core.toggleProcess(afterP5, 'P6');
  assert.equal(Core.getStageCounters(afterP6).admision.done, 2);

  const back = Core.toggleProcess(afterP6, 'P2');
  assert.equal(Core.isProcessDone(back, 'P2'), false);
  assert.equal(Core.getStageCounters(back).analisis.done, 0);

  assert.equal(Core.toggleProcess(back, 'P7').done.p1, false);
  assert.equal(Core.toggleProcess(back, 'P9').done.p1, false);
});

test('checklist: gating, marca, revocación automática y revocación explícita', () => {
  let asistente = Core.createInitialState('2026').asistente;
  assert.equal(Core.getMissingChecklistCount(asistente), 3);
  assert.equal(Core.isReadyEnabled(asistente), false);
  assert.equal(Core.isReadyForLawyer(asistente), false);

  const incomplete = Core.markReady(asistente);
  assert.equal(incomplete.checklist.ready, false);
  asistente = Core.setChecklistItem(asistente, 'citations', true);
  asistente = Core.setChecklistItem(asistente, 'format', true);
  assert.equal(Core.getMissingChecklistCount(asistente), 1);
  assert.equal(Core.isReadyEnabled(asistente), false);
  assert.equal(Core.markReady(asistente).checklist.ready, false);

  const allChecked = Core.setChecklistItem(asistente, 'index', true);
  assert.equal(Core.isReadyEnabled(allChecked), true);
  assert.equal(Core.isReadyForLawyer(allChecked), false);
  const ready = Core.markReady(allChecked);
  assert.equal(ready.checklist.ready, true);
  assert.equal(Core.getProcessStatusText(ready, 'P7'), 'Listo para abogado');
  assert.equal(Core.getStageCounters(ready).entrega.done, 1);
  assert.equal(Core.getStageCounters(ready).entrega.total, 1);

  // Progreso de P1-P6 no marca la checklist ni la marca de listo.
  let progressed = Core.toggleProcess(ready, 'P1');
  assert.equal(progressed.checklist.ready, true);
  const fresh = Core.toggleProcess(Core.createInitialState('2026').asistente, 'P1');
  assert.equal(fresh.checklist.citations, false);
  assert.equal(fresh.checklist.ready, false);

  // Desmarcar una casilla revoca la marca.
  const revokedByCheckbox = Core.setChecklistItem(ready, 'format', false);
  assert.equal(revokedByCheckbox.checklist.ready, false);
  assert.equal(Core.getProcessStatusText(revokedByCheckbox, 'P7'), 'Pendiente');
  assert.equal(Core.isReadyEnabled(revokedByCheckbox), false);

  // Volver a marcar la casilla no marca automáticamente el caso.
  const rechecked = Core.setChecklistItem(revokedByCheckbox, 'format', true);
  assert.equal(Core.isReadyEnabled(rechecked), true);
  assert.equal(rechecked.checklist.ready, false);

  // Revocación explícita conserva las casillas y permite volver a marcar.
  const revokedExplicitly = Core.revokeReady(ready);
  assert.equal(revokedExplicitly.checklist.ready, false);
  assert.equal(revokedExplicitly.checklist.citations, true);
  assert.equal(revokedExplicitly.checklist.format, true);
  assert.equal(revokedExplicitly.checklist.index, true);
  assert.equal(Core.isReadyEnabled(revokedExplicitly), true);
  assert.equal(Core.markReady(revokedExplicitly).checklist.ready, true);
});

test('catálogo: tres etapas y siete procesos con distribución 2/4/1', () => {
  assert.deepEqual(Content.STAGES.map((s) => s.title), [
    'Admisión y Expediente', 'Análisis Jurídico IA', 'Control y Entrega'
  ]);
  assert.deepEqual(Content.STAGES.map((s) => s.id), ['admision', 'analisis', 'entrega']);
  assert.deepEqual(Content.STAGES.map((s) => s.number), [1, 2, 3]);
  assert.deepEqual(Content.STAGES.map((s) => s.processIds), [
    ['P5', 'P6'], ['P1', 'P2', 'P3', 'P4'], ['P7']
  ]);

  assert.equal(Content.PROCESSES.length, 7);
  assert.deepEqual(Content.PROCESSES.map((p) => p.id), ['P5', 'P6', 'P1', 'P2', 'P3', 'P4', 'P7']);
  const byStage = {};
  Content.PROCESSES.forEach((p) => {
    byStage[p.stage] = (byStage[p.stage] || 0) + 1;
    assert.ok(['CryptPad', 'Prudencia.ai'].includes(p.tools[0]));
    (p.actions || []).forEach((a) => {
      if (a.kind === 'link') {
        assert.ok(['formulario', 'carpeta', 'indice', 'kanban', 'calendario', 'borradores', 'prudencia'].includes(a.key));
      } else {
        assert.equal(a.kind, 'prompt');
        assert.ok(['p1', 'p2', 'p3', 'p4', 'p7'].includes(a.promptId));
      }
    });
    assert.equal(/RF-|RNF-|ACT-|prudencia\.ia/.test(p.title + ' ' + p.description + ' ' + (p.note || '')), false);
  });
  assert.deepEqual(byStage, { admision: 2, analisis: 4, entrega: 1 });

  const p6 = Content.PROCESSES.find((p) => p.id === 'P6');
  assert.deepEqual(p6.subfolders, [
    '01_Admision', '02_Recaudos_Probatorios', '03_Analisis_IA',
    '04_Borradores_Escritos', '05_Plantillas_Institucionales'
  ]);
  assert.deepEqual(p6.actions.map((a) => a.key), ['carpeta', 'indice']);
  const p7 = Content.PROCESSES.find((p) => p.id === 'P7');
  assert.deepEqual(p7.tools, ['CryptPad', 'Prudencia.ai']);
  assert.deepEqual(p7.actions.map((a) => a.kind), ['link', 'link', 'link', 'prompt', 'link']);
  assert.match(p7.note, /72 horas/);
});

test('prompts: inventario, campos, estado y textos sin datos de caso ni códigos prohibidos', () => {
  assert.equal(Content.PROMPTS.length, 5);
  assert.deepEqual(Content.PROMPTS.map((p) => p.process), ['P1', 'P2', 'P3', 'P4', 'P7']);
  assert.deepEqual(Content.PROMPTS.map((p) => p.id), ['p1', 'p2', 'p3', 'p4', 'p7']);

  Content.PROMPTS.forEach((prompt) => {
    ['id', 'process', 'version', 'title', 'status', 'whenToUse', 'expectedOutput', 'text'].forEach((field) => {
      assert.equal(typeof prompt[field], 'string');
      assert.ok(prompt[field].trim().length > 0, 'campo vacío: ' + field + ' en ' + prompt.id);
    });
    assert.ok(Array.isArray(prompt.verify) && prompt.verify.length > 0);
    prompt.verify.forEach((item) => assert.ok(item.trim().length > 0));
    assert.ok(['respaldo', 'validada'].includes(prompt.status));
    if (prompt.status === 'validada') {
      assert.ok(prompt.validatedBy && prompt.validatedAt && prompt.evidence);
    } else {
      assert.equal(prompt.validatedBy, null);
      assert.equal(prompt.validatedAt, null);
      assert.equal(prompt.evidence, null);
    }
    const joined = [prompt.title, prompt.whenToUse, prompt.expectedOutput, prompt.text, prompt.verify.join(' ')].join(' ');
    assert.equal(/RF-|RNF-|ACT-|prudencia\.ia/.test(joined), false);
    assert.equal(/EXP-2026-001|Gómez|Logística del Sur/.test(joined), false);
  });
});

test('opciones de nomenclatura: listas cerradas exactas', () => {
  assert.deepEqual(Content.NAMING_OPTIONS.processes.map((p) => p.value), ['P1', 'P2', 'P3', 'P4', 'P5', 'P6', 'P7']);
  assert.deepEqual(Content.NAMING_OPTIONS.docTypes.map((d) => d.value), [
    'Acta', 'Ficha', 'Cronologia', 'Resumen', 'Contrato', 'BorradorEscrito', 'Reporte', 'Indice'
  ]);
  assert.deepEqual(Content.NAMING_OPTIONS.extensions, ['.docx', '.pdf']);
  const labels = Object.fromEntries(Content.NAMING_OPTIONS.docTypes.map((d) => [d.value, d.label]));
  assert.equal(labels.Cronologia, 'Cronología');
  assert.equal(labels.BorradorEscrito, 'Borrador de escrito');
  assert.equal(labels.Indice, 'Índice');
});

test('privacidad estática: sin backend, sin almacenamiento, sin red propia ni URLs externas en el runtime', () => {
  const runtimeFiles = ['index.html', 'config.js', 'content.js', 'core.js', 'app.js'];
  const joined = runtimeFiles.map(readPortal).join('\n');

  ['localStorage', 'sessionStorage', 'indexedDB', 'caches', 'serviceWorker', 'document.cookie',
    'fetch(', 'XMLHttpRequest', 'WebSocket', 'EventSource', 'sendBeacon', 'navigator.clipboard.read',
    'window.open', 'location.href', 'iframe', '<object', '<embed', 'preconnect', 'prefetch', 'dns-prefetch'
  ].forEach((token) => {
    assert.equal(joined.includes(token), false, 'token prohibido en runtime: ' + token);
  });

  assert.equal(/https?:\/\//.test(runtimeFiles.map(readPortal).join('\n')), false, 'no debe haber URLs externas escritas en el runtime');
  assert.equal(/\btype\s*=\s*["']module["']/.test(readPortal('index.html')), false);
  assert.equal(/\bimport\s+/.test(joined), false);
});

test('configuración: siete claves vacías y orden de scripts clásicos', () => {
  const config = readPortal('config.js');
  const keys = ['formulario', 'carpeta', 'indice', 'kanban', 'calendario', 'borradores', 'prudencia'];
  keys.forEach((key) => {
    assert.ok(new RegExp('\\b' + key + ':\\s*""').test(config), 'clave vacía faltante: ' + key);
  });
  const names = [...config.matchAll(/^\s{2}([a-z]+):/gm)].map((m) => m[1]);
  assert.deepEqual(names, keys);

  const html = readPortal('index.html');
  const scripts = [...html.matchAll(/<script src="\.\/([^"]+)"><\/script>/g)].map((m) => m[1]);
  assert.deepEqual(scripts, ['config.js', 'content.js', 'core.js', 'app.js']);
  assert.match(html, /<html lang="es-VE">/);
  assert.match(html, /<a class="skip-link" href="#contenido">Saltar al contenido<\/a>/);
  assert.match(html, /id="anuncios"[^>]*aria-live="polite"/);
  assert.match(html, /class="print-sheet"/);
});

test('paquete: portal no depende de node_modules ni de tests en tiempo de ejecución', () => {
  const html = readPortal('index.html');
  assert.equal(html.includes('node_modules'), false);
  assert.equal(html.includes('../tests'), false);
  const scripts = [...html.matchAll(/<script src="([^"]+)"/g)].map((m) => m[1]);
  scripts.forEach((src) => assert.match(src, /^\.\/[a-z]+\.js$/));
  const links = [...html.matchAll(/<link[^>]+href="([^"]+)"/g)].map((m) => m[1]);
  links.forEach((href) => assert.match(href, /^\.\/[a-z]+\.css$/));
});
