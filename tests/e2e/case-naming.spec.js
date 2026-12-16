'use strict';

const { test, expect } = require('@playwright/test');
const {
  gotoPortal, watchErrors, enterProfile, enterAssistente, goStage,
  fillNaming, installClipboardMock, trackRequests
} = require('./helpers.cjs');

async function setFieldValue(page, selector, value) {
  await page.locator(selector).evaluate((el, next) => {
    el.value = next;
    el.dispatchEvent(new Event('input', { bubbles: true }));
  }, String(value));
}

test.describe('Asistente de nomenclatura', () => {
  test('controles, listas cerradas, atributos y valores por defecto', async ({ page }) => {
    await enterAssistente(page);
    const year = String(new Date().getFullYear());
    await expect(page.locator('#naming-assistant h3')).toHaveText('Asistente de nomenclatura');
    const form = page.locator('#naming-form');
    await expect(form).toHaveAttribute('novalidate', '');
    await expect(form).toHaveAttribute('autocomplete', 'off');
    expect(await form.evaluate((el) => ({ action: el.getAttribute('action'), method: el.getAttribute('method') }))).toEqual({ action: null, method: null });

    await expect(page.locator('#naming-year')).toHaveValue(year);
    await expect(page.locator('#naming-correlative')).toHaveValue('');
    await expect(page.locator('#naming-surname')).toHaveValue('');
    await expect(page.locator('#naming-process')).toHaveValue('');
    await expect(page.locator('#naming-doc-type')).toHaveValue('');
    await expect(page.locator('#naming-version')).toHaveValue('1');
    await expect(page.locator('#naming-extension')).toHaveValue('');

    const attrs = await page.evaluate(() => ['naming-year', 'naming-correlative', 'naming-surname', 'naming-version'].map((id) => {
      const el = document.getElementById(id);
      return { id, tag: el.tagName, type: el.type, inputmode: el.getAttribute('inputmode'), maxlength: el.getAttribute('maxlength'), autocomplete: el.getAttribute('autocomplete') };
    }));
    expect(attrs).toEqual([
      { id: 'naming-year', tag: 'INPUT', type: 'text', inputmode: 'numeric', maxlength: '4', autocomplete: 'off' },
      { id: 'naming-correlative', tag: 'INPUT', type: 'text', inputmode: 'numeric', maxlength: '3', autocomplete: 'off' },
      { id: 'naming-surname', tag: 'INPUT', type: 'text', inputmode: null, maxlength: '80', autocomplete: 'off' },
      { id: 'naming-version', tag: 'INPUT', type: 'text', inputmode: 'numeric', maxlength: '3', autocomplete: 'off' }
    ]);

    const processOptions = await page.locator('#naming-process option').evaluateAll((opts) => opts.map((o) => ({ value: o.value, text: o.textContent })));
    expect(processOptions[0]).toEqual({ value: '', text: 'Selecciona un proceso' });
    expect(processOptions.slice(1).map((o) => o.value)).toEqual(['P1', 'P2', 'P3', 'P4', 'P5', 'P6', 'P7']);
    expect(processOptions.slice(1).map((o) => o.text)).toEqual([
      'P1 — Análisis de la entrevista inicial',
      'P2 — Cronología y resumen',
      'P3 — Revisión formal de contratos',
      'P4 — Redacción asistida de borradores',
      'P5 — Admisión y registro del cliente',
      'P6 — Gestión y organización del expediente',
      'P7 — Control, seguimiento de plazos y entrega'
    ]);

    const docOptions = await page.locator('#naming-doc-type option').evaluateAll((opts) => opts.map((o) => ({ value: o.value, text: o.textContent })));
    expect(docOptions[0]).toEqual({ value: '', text: 'Selecciona el tipo' });
    expect(docOptions.slice(1)).toEqual([
      { value: 'Acta', text: 'Acta' },
      { value: 'Ficha', text: 'Ficha' },
      { value: 'Cronologia', text: 'Cronología' },
      { value: 'Resumen', text: 'Resumen' },
      { value: 'Contrato', text: 'Contrato' },
      { value: 'BorradorEscrito', text: 'Borrador de escrito' },
      { value: 'Reporte', text: 'Reporte' },
      { value: 'Indice', text: 'Índice' }
    ]);

    const extOptions = await page.locator('#naming-extension option').evaluateAll((opts) => opts.map((o) => ({ value: o.value, text: o.textContent })));
    expect(extOptions).toEqual([
      { value: '', text: 'Selecciona la extensión' },
      { value: '.docx', text: '.docx' },
      { value: '.pdf', text: '.pdf' }
    ]);

    // Los tres campos cerrados son <select> (no admiten texto libre).
    expect(await page.locator('#naming-process, #naming-doc-type, #naming-extension').evaluateAll((els) => els.map((el) => el.tagName))).toEqual(['SELECT', 'SELECT', 'SELECT']);

    // Etiquetas visibles y ayudas persistentes asociadas.
    for (const id of ['naming-year', 'naming-correlative', 'naming-surname', 'naming-process', 'naming-doc-type', 'naming-version', 'naming-extension']) {
      await expect(page.locator(`label[for="${id}"]`)).toBeVisible();
      const describedBy = await page.locator('#' + id).getAttribute('aria-describedby');
      expect(describedBy).toContain(id + '-help');
      expect(describedBy).toContain(id + '-error');
    }
    await expect(page.locator('.naming-registry')).toHaveText(
      'El código de caso oficial se genera en Prudencia.ai y se consolida en el formulario de admisión de CryptPad.'
    );
    await expect(page.locator('.naming-root-note')).toHaveText('Referencia para CryptPad; el portal no crea carpetas.');
  });

  test('ejemplo canónico genera las tres salidas, actualiza el caso y normaliza apellidos', async ({ page }) => {
    await enterAssistente(page);
    await expect(page.locator('#case-code')).toHaveText('Sin código de caso');
    await expect(page.locator('#generate-code-btn')).toBeVisible();
    await expect(page.locator('#out-code')).toHaveText('');
    await expect(page.locator('#naming-helper')).toBeVisible();
    await expect(page.locator('#copy-code')).toHaveAttribute('aria-disabled', 'true');
    await expect(page.locator('#copy-file')).toHaveAttribute('aria-disabled', 'true');
    await expect(page.locator('#copy-root')).toHaveAttribute('aria-disabled', 'true');

    await fillNaming(page);
    await expect(page.locator('#out-code')).toHaveText('EXP-2026-001');
    await expect(page.locator('#out-file')).toHaveText('EXP-2026-001_P4_BorradorEscrito_v1.docx');
    await expect(page.locator('#out-root')).toHaveText('EXP-2026-001 - GOMEZ');
    await expect(page.locator('#case-code')).toHaveText('EXP-2026-001');
    await expect(page.locator('#generate-code-btn')).toBeHidden();
    await expect(page.locator('#naming-helper')).toBeHidden();
    await expect(page.locator('#copy-code')).not.toHaveAttribute('aria-disabled', 'true');
    await expect(page.locator('#copy-file')).not.toHaveAttribute('aria-disabled', 'true');
    await expect(page.locator('#copy-root')).not.toHaveAttribute('aria-disabled', 'true');

    // Normalización de tildes, ñ, mayúsculas y separadores.
    await fillNaming(page, {
      correlative: '7',
      surname: '  de la Cruz-Núñez  ',
      process: 'P2',
      docType: 'Cronologia',
      version: '02',
      extension: '.pdf'
    });
    await expect(page.locator('#out-code')).toHaveText('EXP-2026-007');
    await expect(page.locator('#out-file')).toHaveText('EXP-2026-007_P2_Cronologia_v2.pdf');
    await expect(page.locator('#out-root')).toHaveText('EXP-2026-007 - DE_LA_CRUZ_NUNEZ');
    await expect(page.locator('#case-code')).toHaveText('EXP-2026-007');

    // Límites válidos 999 / 999.
    await fillNaming(page, { correlative: '999', version: '999', surname: 'Gómez' });
    await expect(page.locator('#out-code')).toHaveText('EXP-2026-999');
    await expect(page.locator('#out-file')).toHaveText('EXP-2026-999_P4_BorradorEscrito_v999.docx');

    // Al invalidar un campo se revierte el caso de trabajo.
    await page.locator('#naming-correlative').fill('');
    await expect(page.locator('#case-code')).toHaveText('Sin código de caso');
    await expect(page.locator('#generate-code-btn')).toBeVisible();
    await expect(page.locator('#out-code')).toHaveText('');
    await expect(page.locator('#out-file')).toHaveText('');
    await expect(page.locator('#out-root')).toHaveText('');
  });

  test('validación tolerante: sin error al entrar a campo vacío, error al salir, corrección inmediata y sin autocorrección', async ({ page }) => {
    await enterAssistente(page);

    // En un campo vacío recién enfocado no hay error.
    await page.locator('#naming-correlative').focus();
    await expect(page.locator('#naming-correlative-error')).toHaveText('');
    await expect(page.locator('#naming-correlative')).not.toHaveAttribute('aria-invalid', 'true');

    // Al perder el foco vacío aparece el error.
    await page.locator('#naming-correlative').blur();
    await expect(page.locator('#naming-correlative-error')).not.toHaveText('');
    await expect(page.locator('#naming-correlative')).toHaveAttribute('aria-invalid', 'true');

    // Al corregir desaparece sin recargar.
    await page.locator('#naming-correlative').fill('1');
    await expect(page.locator('#naming-correlative-error')).toHaveText('');
    await expect(page.locator('#naming-correlative')).not.toHaveAttribute('aria-invalid', 'true');

    // Resto de campos válidos para aislar cada error.
    await page.locator('#naming-surname').fill('Gómez');
    await page.locator('#naming-process').selectOption('P4');
    await page.locator('#naming-doc-type').selectOption('BorradorEscrito');
    await page.locator('#naming-extension').selectOption('.docx');
    await expect(page.locator('#out-code')).toHaveText('EXP-2026-001');

    // Correlativo 1000 inválido: no se corrige ni se generan salidas.
    await page.locator('#naming-correlative').evaluate((el) => {
      el.value = '1000';
      el.dispatchEvent(new Event('input', { bubbles: true }));
    });
    await expect(page.locator('#naming-correlative')).toHaveValue('1000');
    await expect(page.locator('#naming-correlative-error')).toContainText('1 y 999');
    await expect(page.locator('#naming-correlative')).toHaveAttribute('aria-invalid', 'true');
    await expect(page.locator('#out-code')).toHaveText('');
    await expect(page.locator('#copy-code')).toHaveAttribute('aria-disabled', 'true');

    // Correlativo 2026-1 y abc inválidos, sin transformación silenciosa.
    await setFieldValue(page, '#naming-correlative', '2026-1');
    await expect(page.locator('#naming-correlative')).toHaveValue('2026-1');
    await expect(page.locator('#naming-correlative')).toHaveAttribute('aria-invalid', 'true');
    await expect(page.locator('#naming-correlative-error')).not.toHaveText('');
    await expect(page.locator('#out-code')).toHaveText('');

    await setFieldValue(page, '#naming-correlative', 'abc');
    await expect(page.locator('#naming-correlative')).toHaveValue('abc');
    await expect(page.locator('#naming-correlative')).toHaveAttribute('aria-invalid', 'true');
    await expect(page.locator('#naming-correlative-error')).not.toHaveText('');

    // Corregir el único campo inválido actualiza todo inmediatamente.
    await page.locator('#naming-correlative').fill('1');
    await expect(page.locator('#naming-correlative-error')).toHaveText('');
    await expect(page.locator('#out-code')).toHaveText('EXP-2026-001');
    await expect(page.locator('#copy-code')).not.toHaveAttribute('aria-disabled', 'true');

    // Versión 0 inválida y no corregida.
    await page.locator('#naming-version').fill('0');
    await expect(page.locator('#naming-version')).toHaveValue('0');
    await expect(page.locator('#naming-version-error')).toContainText('1 y 999');
    await expect(page.locator('#out-code')).toHaveText('');
    await page.locator('#naming-version').fill('1');
    await expect(page.locator('#naming-version-error')).toHaveText('');

    // Año fuera de rango, no numérico y año 1999.
    await page.locator('#naming-year').fill('1999');
    await expect(page.locator('#naming-year-error')).toContainText('2000 y 2100');
    await expect(page.locator('#out-code')).toHaveText('');
    await setFieldValue(page, '#naming-year', '2026-1');
    await expect(page.locator('#naming-year')).toHaveValue('2026-1');
    await expect(page.locator('#naming-year')).toHaveAttribute('aria-invalid', 'true');
    await expect(page.locator('#out-code')).toHaveText('');
    await page.locator('#naming-year').fill('2026');
    await expect(page.locator('#out-code')).toHaveText('EXP-2026-001');

    // Apellido solo de signos o vacío.
    await page.locator('#naming-surname').fill('*** ---');
    await expect(page.locator('#naming-surname')).toHaveAttribute('aria-invalid', 'true');
    await expect(page.locator('#naming-surname-error')).not.toHaveText('');
    await expect(page.locator('#out-code')).toHaveText('');
    await page.locator('#naming-surname').fill('Gómez');
    await expect(page.locator('#out-code')).toHaveText('EXP-2026-001');

    // Apellido normalizado mayor a 40 caracteres.
    await page.locator('#naming-surname').fill('a'.repeat(41));
    await expect(page.locator('#naming-surname-error')).toContainText('40');
    await expect(page.locator('#out-code')).toHaveText('');
  });

  test('copia exacta de las tres salidas con confirmación visible y anunciada', async ({ page }) => {
    await installClipboardMock(page);
    await enterAssistente(page);
    await fillNaming(page);

    const outputs = {
      code: 'EXP-2026-001',
      file: 'EXP-2026-001_P4_BorradorEscrito_v1.docx',
      root: 'EXP-2026-001 - GOMEZ'
    };
    const labels = {
      code: 'Código de caso',
      file: 'Nombre de archivo',
      root: 'Carpeta raíz sugerida'
    };
    for (const type of ['code', 'file', 'root']) {
      const button = page.locator(`#copy-${type}`);
      await button.click();
      await expect(page.locator(`#copy-feedback-${type}`)).toHaveText('Copiado.');
      await expect(page.locator('#anuncios')).toContainText(labels[type] + ' copiado correctamente.');
      await expect(button).toBeFocused();
      const state = await page.evaluate(() => window.__copyState);
      expect(state.writes[state.writes.length - 1]).toBe(outputs[type]);
      expect(state.reads).toBe(0);
      expect(state.execCalls).toEqual([]);
    }

    const outputStyles = await page.locator('#out-file').evaluate((el) => {
      const style = getComputedStyle(el);
      return { userSelect: style.userSelect, overflowWrap: style.overflowWrap };
    });
    expect(outputStyles.userSelect).toBe('text');
    expect(['anywhere', 'break-word']).toContain(outputStyles.overflowWrap);
  });

  test('fallo del portapapeles: sin falso éxito, salidas seleccionables y respaldo manual', async ({ page }) => {
    await installClipboardMock(page, { fail: true, execResult: false });
    await enterAssistente(page);
    await fillNaming(page);
    const copyFile = page.locator('#copy-file');
    await copyFile.click();
    await expect(page.locator('#copy-feedback-file')).toContainText('No se pudo copiar automáticamente');
    await expect(page.locator('#copy-feedback-file')).not.toContainText('Copiado.');
    await expect(page.locator('#anuncios')).toContainText('No se pudo copiar automáticamente');
    await expect(page.locator('#anuncios')).not.toContainText('copiado correctamente');
    await expect(page.locator('#out-file')).toHaveText('EXP-2026-001_P4_BorradorEscrito_v1.docx');
    await expect(page.locator('#out-file')).toBeVisible();
    await expect(copyFile).toBeFocused();
    const state = await page.evaluate(() => window.__copyState);
    expect(state.writes).toEqual([]);
    expect(state.execCalls.length).toBe(1);
    expect(state.execCalls[0].value).toBe('EXP-2026-001_P4_BorradorEscrito_v1.docx');
    expect(state.reads).toBe(0);

    // Si el respaldo execCommand tiene éxito, se confirma.
    const page2 = await page.context().newPage();
    await installClipboardMock(page2, { fail: true, execResult: true });
    await enterAssistente(page2);
    await fillNaming(page2);
    await page2.locator('#copy-code').click();
    await expect(page2.locator('#copy-feedback-code')).toHaveText('Copiado.');
    await expect(page2.locator('#anuncios')).toContainText('Código de caso copiado correctamente.');
    const state2 = await page2.evaluate(() => window.__copyState);
    expect(state2.writes).toEqual([]);
    expect(state2.execCalls.length).toBe(1);
    expect(state2.execCalls[0].value).toBe('EXP-2026-001');
    await page2.close();
  });

  test('apellido con intento de inyección: texto plano sin elementos ni scripts', async ({ page }) => {
    const errors = watchErrors(page);
    const dialogs = [];
    page.on('dialog', async (dialog) => { dialogs.push(dialog.message()); await dialog.dismiss(); });
    await enterAssistente(page);
    await page.evaluate(() => { window.__xssExecuted = false; });
    await fillNaming(page, { surname: '<img src=x onerror=window.x=1>' });
    expect(dialogs).toEqual([]);
    expect(await page.evaluate(() => window.__xssExecuted)).toBe(false);
    await expect(page.locator('#app img')).toHaveCount(1); // solo el logotipo de marca
    await expect(page.locator('#app img[src="x"]')).toHaveCount(0);
    await expect(page.locator('#out-root img')).toHaveCount(0);
    const rootText = await page.locator('#out-root').textContent();
    expect(rootText).toMatch(/^EXP-2026-001 - [A-Z0-9_]+$/);
    expect(rootText).not.toContain('<');
    expect(rootText).not.toContain('>');
    expect(await page.locator('#out-root').evaluate((el) => el.children.length)).toBe(0);
    expect(errors.pageErrors).toEqual([]);
  });

  test('«Generar código de caso» lleva a la etapa 1 y enfoca el asistente; recargar borra todo', async ({ page }) => {
    await installClipboardMock(page);
    await enterAssistente(page, 'analisis');
    await expect(page.locator('#case-code')).toHaveText('Sin código de caso');
    const gen = page.locator('#generate-code-btn');
    await gen.focus();
    await page.keyboard.press('Enter');
    await expect(page).toHaveURL(/#\/espacio\/admision$/);
    await expect(page.locator('#naming-year')).toBeFocused();

    await fillNaming(page);
    await expect(page.locator('#case-code')).toHaveText('EXP-2026-001');
    await page.locator('#copy-file').click();
    await expect(page.locator('#copy-feedback-file')).toHaveText('Copiado.');

    const snapshot = await page.evaluate(() => ({
      href: window.location.href,
      hash: window.location.hash,
      cookie: document.cookie,
      local: window.localStorage.length,
      session: window.sessionStorage.length
    }));
    expect(snapshot.hash).toBe('#/espacio/admision');
    expect(snapshot.href).not.toMatch(/EXP-2026-001|GOMEZ|Gómez|BorradorEscrito/);
    expect(snapshot.cookie).toBe('');
    expect(snapshot.local).toBe(0);
    expect(snapshot.session).toBe(0);
    const dbList = await page.evaluate(async () => (indexedDB.databases ? (await indexedDB.databases()).length : 0));
    expect(dbList).toBe(0);
    const cacheKeys = await page.evaluate(async () => (window.caches ? (await window.caches.keys()).length : 0));
    expect(cacheKeys).toBe(0);

    await page.reload();
    await expect(page).toHaveURL(/#\/perfil$/);
    await enterProfile(page, 'asistente');
    await expect(page.locator('#case-code')).toHaveText('Sin código de caso');
    await expect(page.locator('#naming-year')).toHaveValue(String(new Date().getFullYear()));
    await expect(page.locator('#naming-correlative')).toHaveValue('');
    await expect(page.locator('#naming-surname')).toHaveValue('');
    await expect(page.locator('#naming-version')).toHaveValue('1');
    await expect(page.locator('#out-code')).toHaveText('');
  });

  test('los datos de nomenclatura no dejan rastro en URL, almacenamiento ni red', async ({ page }) => {
    await installClipboardMock(page);
    const requests = trackRequests(page);
    await enterAssistente(page);
    await fillNaming(page);
    await page.locator('#copy-code').click();
    await page.locator('#copy-file').click();
    await page.locator('#copy-root').click();
    await expect(page.locator('#copy-feedback-root')).toHaveText('Copiado.');

    const state = await page.evaluate(() => ({
      href: window.location.href,
      hash: window.location.hash,
      cookie: document.cookie,
      local: JSON.stringify(Object.entries(window.localStorage)),
      session: JSON.stringify(Object.entries(window.sessionStorage)),
      copyState: window.__copyState
    }));
    expect(state.href).not.toContain('EXP-2026-001');
    expect(state.href).not.toContain('GOMEZ');
    expect(state.href).not.toContain('BorradorEscrito');
    expect(state.cookie).toBe('');
    expect(state.local).toBe('[]');
    expect(state.session).toBe('[]');
    expect(state.copyState.reads).toBe(0);
    requests.forEach((url) => {
      expect(url).not.toContain('EXP-2026-001');
      expect(url).not.toContain('GOMEZ');
      expect(url).not.toContain('BorradorEscrito');
      expect(url.startsWith('file://')).toBe(true);
    });
  });
});
