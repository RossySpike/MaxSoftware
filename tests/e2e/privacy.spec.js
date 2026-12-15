'use strict';

const { test, expect } = require('@playwright/test');
const {
  gotoPortal, configure, watchErrors, enterProfile, enterAssistente, goStage,
  fillNaming, installClipboardMock, trackRequests, changeProfile, VALID_CONFIG
} = require('./helpers.cjs');

async function storageAudit(page) {
  return page.evaluate(async () => {
    let databases = [];
    if (window.indexedDB && typeof window.indexedDB.databases === 'function') {
      databases = (await window.indexedDB.databases()).map((db) => db.name);
    }
    let cacheKeys = [];
    if (window.caches && typeof window.caches.keys === 'function') {
      cacheKeys = await window.caches.keys();
    }
    let serviceWorkers = [];
    try {
      if (navigator.serviceWorker && typeof navigator.serviceWorker.getRegistrations === 'function') {
        serviceWorkers = (await navigator.serviceWorker.getRegistrations()).map((reg) => reg.scope);
      }
    } catch (error) {
      // file:// no admite Service Workers; se registra como ausencia de registros.
      serviceWorkers = [];
    }
    return {
      cookie: document.cookie,
      localStorageLength: window.localStorage.length,
      sessionStorageLength: window.sessionStorage.length,
      localStorageKeys: Object.keys(window.localStorage),
      sessionStorageKeys: Object.keys(window.sessionStorage),
      databases,
      cacheKeys,
      serviceWorkers
    };
  });
}

test.describe('Privacidad, estado en memoria y minimización', () => {
  test('recorrido completo sin almacenamiento, cookies, Service Worker ni peticiones externas propias', async ({ page }) => {
    const errors = watchErrors(page);
    await installClipboardMock(page);
    await configure(page, VALID_CONFIG);
    const requests = trackRequests(page);
    const popups = [];
    page.on('popup', (popup) => popups.push(popup));

    await gotoPortal(page);
    await enterProfile(page, 'asistente');
    await fillNaming(page, { surname: 'PrivacidadTotal', correlative: '42' });
    await page.locator('#copy-file').click();
    await expect(page.locator('#copy-feedback-file')).toHaveText('Copiado.');
    await page.locator('#progress-P5').check();
    await goStage(page, 'analisis');
    await page.locator('#progress-P1').check();
    await page.locator('[data-copy-prompt="p1"]').click();
    await expect(page.locator('[data-prompt-feedback="p1"]')).toHaveText('Prompt copiado.');
    await goStage(page, 'entrega');
    await page.locator('#chk-citations').check();
    await page.locator('#chk-format').check();
    await page.locator('#chk-index').check();
    await page.locator('#mark-ready-btn').click();
    await expect(page.locator('#ready-status')).toHaveText('Estado: Listo para abogado');
    await page.evaluate(() => { window.print = () => {}; });
    await page.locator('#print-checklist-btn').click();

    await changeProfile(page);
    await enterProfile(page, 'abogado');
    await changeProfile(page);
    await enterProfile(page, 'cliente');
    await changeProfile(page);

    const audit = await storageAudit(page);
    expect(audit).toEqual({
      cookie: '',
      localStorageLength: 0,
      sessionStorageLength: 0,
      localStorageKeys: [],
      sessionStorageKeys: [],
      databases: [],
      cacheKeys: [],
      serviceWorkers: []
    });

    const hash = await page.evaluate(() => window.location.hash);
    expect(hash).toBe('#/perfil');
    expect(hash).not.toMatch(/EXP-|Privacidad|PrivacidadTotal|DOCX|Borrador/);

    // Firefox no emite eventos request para file://; cualquier solicitud observada debe ser local.
    requests.forEach((url) => {
      expect(url.startsWith('file://'), 'petición no local: ' + url).toBe(true);
      expect(url).not.toContain('EXP-');
      expect(url).not.toContain('PrivacidadTotal');
    });
    const resources = await page.evaluate(() => performance.getEntriesByType('resource').map((entry) => entry.name));
    resources.forEach((url) => {
      expect(url.startsWith('file://')).toBe(true);
    });
    expect(popups).toEqual([]);
    expect(errors.pageErrors).toEqual([]);
    expect(errors.consoleErrors).toEqual([]);
  });

  test('recargar restablece todo el estado sin recuperar nada del navegador', async ({ page }) => {
    await installClipboardMock(page);
    await enterAssistente(page);
    await fillNaming(page, { surname: 'ReinicioSeguro' });
    await page.locator('#copy-code').click();
    await page.locator('#progress-P5').check();
    await goStage(page, 'analisis');
    await page.locator('#progress-P3').check();
    await goStage(page, 'entrega');
    await page.locator('#chk-citations').check();
    await page.locator('#chk-format').check();
    await page.locator('#chk-index').check();
    await page.locator('#mark-ready-btn').click();
    await expect(page.locator('#ready-status')).toHaveText('Estado: Listo para abogado');

    await page.reload();
    await expect(page).toHaveURL(/#\/perfil$/);
    await expect(page.locator('#contenido h1')).toHaveText('¿Cómo vas a usar la suite?');
    await enterProfile(page, 'asistente');
    await expect(page.locator('#stage-heading')).toHaveText('Admisión y Expediente');
    await expect(page.locator('#case-code')).toHaveText('Sin código de caso');
    await expect(page.locator('#naming-surname')).toHaveValue('');
    await expect(page.locator('#naming-correlative')).toHaveValue('');
    expect(await page.locator('#progress-P5').isChecked()).toBe(false);
    await goStage(page, 'analisis');
    expect(await page.locator('#progress-P3').isChecked()).toBe(false);
    await goStage(page, 'entrega');
    expect(await page.locator('#chk-citations').isChecked()).toBe(false);
    expect(await page.locator('#chk-format').isChecked()).toBe(false);
    expect(await page.locator('#chk-index').isChecked()).toBe(false);
    await expect(page.locator('#ready-status')).toHaveText('Estado: Pendiente');
    await expect(page.locator('#card-P7 .status-pill')).toContainText('Pendiente');
    const audit = await storageAudit(page);
    expect(audit.cookie).toBe('');
    expect(audit.localStorageLength).toBe(0);
    expect(audit.sessionStorageLength).toBe(0);
    expect(audit.databases).toEqual([]);
    expect(audit.cacheKeys).toEqual([]);
    expect(audit.serviceWorkers).toEqual([]);
  });

  test('captura mínima: solo el apellido es dato personal libre; sin cargas, permisos ni descargas', async ({ page }) => {
    await installClipboardMock(page);
    await gotoPortal(page);
    const inputsPerfil = await page.locator('#contenido input, #contenido select, #contenido textarea').count();
    expect(inputsPerfil).toBe(0);

    await enterProfile(page, 'cliente');
    expect(await page.locator('#contenido input, #contenido select, #contenido textarea').count()).toBe(0);
    await changeProfile(page);

    await enterProfile(page, 'asistente');
    const controls = await page.evaluate(() => Array.from(document.querySelectorAll('#contenido input, #contenido select, #contenido textarea'))
      .map((el) => ({
        tag: el.tagName,
        id: el.id,
        type: el.type || null,
        name: el.getAttribute('name')
      })));
    expect(controls).toEqual([
      { tag: 'INPUT', id: 'progress-P5', type: 'checkbox', name: null },
      { tag: 'INPUT', id: 'progress-P6', type: 'checkbox', name: null },
      { tag: 'INPUT', id: 'naming-year', type: 'text', name: 'year' },
      { tag: 'INPUT', id: 'naming-correlative', type: 'text', name: 'correlative' },
      { tag: 'INPUT', id: 'naming-surname', type: 'text', name: 'surname' },
      { tag: 'SELECT', id: 'naming-process', type: 'select-one', name: 'process' },
      { tag: 'SELECT', id: 'naming-doc-type', type: 'select-one', name: 'docType' },
      { tag: 'INPUT', id: 'naming-version', type: 'text', name: 'version' },
      { tag: 'SELECT', id: 'naming-extension', type: 'select-one', name: 'extension' }
    ]);
    await goStage(page, 'analisis');
    const analysisInputs = await page.evaluate(() => Array.from(document.querySelectorAll('#contenido input, #contenido select, #contenido textarea'))
      .map((el) => ({ tag: el.tagName, type: el.type }))); 
    expect(analysisInputs.every((item) => item.tag === 'INPUT' && item.type === 'checkbox')).toBe(true);
    expect(analysisInputs.length).toBe(4);

    await goStage(page, 'entrega');
    const deliverInputs = await page.evaluate(() => Array.from(document.querySelectorAll('#contenido input, #contenido select, #contenido textarea'))
      .map((el) => ({ tag: el.tagName, type: el.type })));
    expect(deliverInputs.every((item) => item.tag === 'INPUT' && item.type === 'checkbox')).toBe(true);
    expect(deliverInputs.length).toBe(3);

    // Sin controles de carga, descarga, contraseñas ni editores.
    const forbidden = await page.evaluate(() => ({
      files: document.querySelectorAll('input[type="file"]').length,
      downloads: document.querySelectorAll('a[download]').length,
      passwords: document.querySelectorAll('input[type="password"]').length,
      textareas: document.querySelectorAll('textarea').length,
      editables: document.querySelectorAll('[contenteditable="true"]').length
    }));
    expect(forbidden).toEqual({ files: 0, downloads: 0, passwords: 0, textareas: 0, editables: 0 });

    const permissions = await page.evaluate(async () => {
      const names = ['geolocation', 'camera', 'microphone', 'notifications', 'clipboard-read'];
      const result = {};
      for (const name of names) {
        try {
          const status = await navigator.permissions.query({ name });
          result[name] = status.state;
        } catch (error) {
          result[name] = 'unsupported';
        }
      }
      return result;
    });
    Object.values(permissions).forEach((state) => {
      expect(['prompt', 'denied', 'unsupported']).toContain(state);
      expect(state).not.toBe('granted');
    });
    const copyState = await page.evaluate(() => window.__copyState);
    expect(copyState.reads).toBe(0);
  });

  test('el caso ficticio no aparece precargado ni como dato almacenado', async ({ page }) => {
    await gotoPortal(page);
    await enterProfile(page, 'asistente');
    await expect(page.locator('#case-code')).toHaveText('Sin código de caso');
    await expect(page.locator('#generate-code-btn')).toBeVisible();
    const text = await page.locator('body').innerText();
    ['María Elena', 'Logística del Sur', 'INSP-CCS-2026-4419', 'EXP-2026-001', 'Gómez'].forEach((value) => {
      expect(text).not.toContain(value);
    });
    await expect(page.locator('#naming-year')).toHaveValue(String(new Date().getFullYear()));
    await expect(page.locator('#naming-version')).toHaveValue('1');
    await expect(page.locator('#naming-surname')).toHaveValue('');
  });

  test('aviso de vista previa sin autenticación en trabajo y supervisión', async ({ page }) => {
    await enterAssistente(page);
    await expect(page.locator('.preview-notice')).toHaveText(
      'Vista previa de perfil. Los permisos reales se aplican en CryptPad y Prudencia.ai.'
    );
    await changeProfile(page);
    await enterProfile(page, 'abogado');
    await expect(page.locator('.preview-notice')).toHaveText(
      'Vista previa de perfil. Los permisos reales se aplican en CryptPad y Prudencia.ai.'
    );
    await changeProfile(page);
    await enterProfile(page, 'cliente');
    await expect(page.locator('.preview-notice')).toHaveCount(0);
    await expect(page.locator('.demo-notice')).toHaveText('Vista demostrativa · El portal no almacena datos de expedientes');
  });
});
