'use strict';

const { test, expect } = require('@playwright/test');
const {
  gotoPortal, watchErrors, enterProfile, enterAssistente, goStage,
  fillNaming, trackRequests, changeProfile
} = require('./helpers.cjs');

const CHECKLIST_LABELS = [
  'Citas verificadas contra los recaudos originales',
  'Formato DOCX/PDF preservado',
  'Archivo registrado en el Índice Maestro'
];

async function stubPrint(page) {
  await page.evaluate(() => {
    window.__printCalls = 0;
    window.__printSnapshot = null;
    window.print = function () {
      window.__printCalls += 1;
      const sheet = document.getElementById('print-sheet');
      window.__printSnapshot = {
        sheetText: sheet.textContent,
        sheetHtml: sheet.innerHTML,
        sheetDisplay: getComputedStyle(sheet).display,
        appDisplay: getComputedStyle(document.getElementById('app')).display,
        controls: sheet.querySelectorAll('button, input, select, textarea, a').length,
        activeId: document.activeElement ? document.activeElement.id : null
      };
    };
  });
}

function countPdfPages(buffer) {
  const text = buffer.toString('latin1');
  const matches = text.match(/\/Type\s*\/Page\b/g);
  return matches ? matches.length : 0;
}

test.describe('Checklist de entrega, marca «Listo para abogado» e impresión', () => {
  test('estado inicial: tres casillas desmarcadas, control bloqueado con motivo y sin red', async ({ page }) => {
    const errors = watchErrors(page);
    const requests = trackRequests(page);
    await enterAssistente(page, 'entrega');
    await page.waitForTimeout(100);
    const before = requests.length;

    await expect(page.locator('#quality-checklist h3')).toHaveText('Control de calidad de entrega');
    await expect(page.locator('.checklist-scope')).toHaveText(
      'Verificación manual del Asistente Legal. El portal no comprueba documentos ni envía el expediente.'
    );
    const checkboxes = page.locator('#quality-checklist .checklist-item input[type="checkbox"]');
    await expect(checkboxes).toHaveCount(3);
    await expect(page.locator('#quality-checklist .checklist-item label')).toHaveText(CHECKLIST_LABELS);
    for (let i = 0; i < 3; i += 1) {
      await expect(checkboxes.nth(i)).not.toBeChecked();
    }
    const mark = page.locator('#mark-ready-btn');
    await expect(mark).toHaveAttribute('aria-disabled', 'true');
    const reasonId = await mark.getAttribute('aria-describedby');
    await expect(page.locator('#' + reasonId)).toHaveText('Faltan 3 verificaciones por confirmar.');
    await expect(page.locator('#ready-status')).toHaveText('Estado: Pendiente');
    await expect(page.locator('#revoke-ready-btn')).toHaveCount(0);
    await expect(page.locator('#print-checklist-btn')).toBeVisible();
    await expect(page.locator('#card-P7 .status-pill')).toContainText('Pendiente');
    await expect(page.locator('.checklist-note')).toHaveText(
      'La entrega, el cambio de estado oficial y la aprobación se realizan en CryptPad y Prudencia.ai.'
    );

    // Activar el control bloqueado anuncia el motivo y no cambia el estado.
    await mark.focus();
    await page.keyboard.press('Enter');
    await expect(page.locator('#anuncios')).toContainText('Faltan 3 verificaciones por confirmar.');
    await page.keyboard.press('Space');
    await mark.click({ force: true });
    await expect(page.locator('#ready-status')).toHaveText('Estado: Pendiente');
    await expect(page.locator('#card-P7 .status-pill')).toContainText('Pendiente');

    await page.waitForTimeout(100);
    expect(requests.length).toBe(before);
    expect(errors.pageErrors).toEqual([]);
  });

  test('el progreso de P1–P6 no marca la checklist ni habilita la marca', async ({ page }) => {
    await enterAssistente(page);
    await page.locator('#progress-P5').check();
    await page.locator('#progress-P6').check();
    await goStage(page, 'analisis');
    for (const id of ['P1', 'P2', 'P3', 'P4']) {
      await page.locator(`#progress-${id}`).check();
    }
    const requestsBefore = [];
    page.on('request', (request) => requestsBefore.push(request.url()));
    await goStage(page, 'entrega');
    const boxes = page.locator('#quality-checklist input[type="checkbox"]');
    for (let i = 0; i < 3; i += 1) {
      await expect(boxes.nth(i)).not.toBeChecked();
    }
    await expect(page.locator('#mark-ready-btn')).toHaveAttribute('aria-disabled', 'true');
    await expect(page.locator('#ready-status')).toHaveText('Estado: Pendiente');
    expect(requestsBefore).toEqual([]);
  });

  test('dos casillas bloquean con motivo; tres habilitan, marcan P7, mapa y contadores y anuncian', async ({ page }) => {
    const errors = watchErrors(page);
    const requests = trackRequests(page);
    await enterAssistente(page, 'entrega');
    await page.waitForTimeout(100);
    const before = requests.length;

    await page.locator('#chk-citations').check();
    await expect(page.locator('#chk-citations')).toBeFocused();
    await expect(page.locator('#anuncios')).toContainText('Verificación marcada.');
    await page.locator('#chk-format').check();
    const mark = page.locator('#mark-ready-btn');
    await expect(mark).toHaveAttribute('aria-disabled', 'true');
    await expect(page.locator('#mark-ready-reason')).toHaveText('Falta 1 verificación por confirmar.');
    await expect(page.locator('#card-P7 .status-pill')).toContainText('Pendiente');
    await expect(page.locator('[data-stage-link="entrega"] .stage-count')).toHaveText('0 de 1');
    await expect(page.locator('#chk-format')).toBeFocused();

    await page.locator('#chk-index').check();
    await expect(mark).not.toHaveAttribute('aria-disabled', 'true');
    await mark.click();
    await expect(page.locator('#ready-status')).toHaveText('Estado: Listo para abogado');
    await expect(page.locator('#card-P7 .status-pill')).toContainText('Listo para abogado');
    await expect(page.locator('#card-P7 .status-pill svg')).toHaveCount(1);
    await expect(page.locator('.map-process[data-map-process="P7"] .map-process-status')).toHaveText('Listo para abogado');
    await expect(page.locator('[data-stage-link="entrega"] .stage-count')).toHaveText('1 de 1');
    await expect(page.locator('.map-group').nth(2).locator('.map-counter')).toHaveText('1 de 1');
    await expect(page.locator('#revoke-ready-btn')).toBeVisible();
    await expect(mark).toHaveAttribute('aria-disabled', 'true');
    await expect(page.locator('#anuncios')).toContainText('Caso marcado como listo para abogado');
    await expect(mark).toBeFocused();

    // La marca no añade peticiones de red.
    await page.waitForTimeout(100);
    expect(requests.length).toBe(before);
    expect(errors.pageErrors).toEqual([]);
  });

  test('desmarcar una casilla revoca la marca y «Revocar marca» conserva las casillas', async ({ page }) => {
    await enterAssistente(page, 'entrega');
    await page.locator('#chk-citations').check();
    await page.locator('#chk-format').check();
    await page.locator('#chk-index').check();
    await page.locator('#mark-ready-btn').click();
    await expect(page.locator('#ready-status')).toHaveText('Estado: Listo para abogado');

    // Desmarcar una casilla revoca automáticamente.
    await page.locator('#chk-format').uncheck();
    await expect(page.locator('#chk-format')).toBeFocused();
    await expect(page.locator('#ready-status')).toHaveText('Estado: Pendiente');
    await expect(page.locator('#card-P7 .status-pill')).toContainText('Pendiente');
    await expect(page.locator('.map-process[data-map-process="P7"] .map-process-status')).toHaveText('Pendiente');
    await expect(page.locator('[data-stage-link="entrega"] .stage-count')).toHaveText('0 de 1');
    await expect(page.locator('#mark-ready-btn')).toHaveAttribute('aria-disabled', 'true');
    await expect(page.locator('#mark-ready-reason')).toHaveText('Falta 1 verificación por confirmar.');
    await expect(page.locator('#revoke-ready-btn')).toHaveCount(0);
    await expect(page.locator('#anuncios')).toContainText('revocada');
    expect(await page.locator('#chk-citations').isChecked()).toBe(true);
    expect(await page.locator('#chk-index').isChecked()).toBe(true);
    expect(await page.locator('#chk-format').isChecked()).toBe(false);

    // Volver a marcar la casilla habilita pero no marca automáticamente.
    await page.locator('#chk-format').check();
    await expect(page.locator('#mark-ready-btn')).not.toHaveAttribute('aria-disabled', 'true');
    await expect(page.locator('#ready-status')).toHaveText('Estado: Pendiente');
    await page.locator('#mark-ready-btn').click();
    await expect(page.locator('#ready-status')).toHaveText('Estado: Listo para abogado');

    // Revocación explícita conserva las tres casillas marcadas.
    await page.locator('#revoke-ready-btn').click();
    await expect(page.locator('#ready-status')).toHaveText('Estado: Pendiente');
    await expect(page.locator('#card-P7 .status-pill')).toContainText('Pendiente');
    await expect(page.locator('#mark-ready-btn')).not.toHaveAttribute('aria-disabled', 'true');
    await expect(page.locator('#mark-ready-btn')).toBeFocused();
    await expect(page.locator('#revoke-ready-btn')).toHaveCount(0);
    await expect(page.locator('#anuncios')).toContainText('revocada');
    expect(await page.locator('#chk-citations').isChecked()).toBe(true);
    expect(await page.locator('#chk-format').isChecked()).toBe(true);
    expect(await page.locator('#chk-index').isChecked()).toBe(true);
  });

  test('la checklist no está disponible para Cliente ni Abogado Supervisor', async ({ page }) => {
    await gotoPortal(page);
    await enterProfile(page, 'cliente');
    await expect(page.locator('#quality-checklist')).toHaveCount(0);
    await expect(page.locator('#mark-ready-btn')).toHaveCount(0);
    await expect(page.locator('#chk-citations')).toHaveCount(0);
    await changeProfile(page);
    await enterProfile(page, 'abogado');
    await expect(page.locator('#quality-checklist')).toHaveCount(0);
    await expect(page.locator('#mark-ready-btn')).toHaveCount(0);
    await expect(page.locator('#chk-citations')).toHaveCount(0);
  });

  test('hoja imprimible: contenido completo, oculta en pantalla, foco y estado conservados', async ({ page }) => {
    await enterAssistente(page);
    await fillNaming(page);
    await goStage(page, 'entrega');
    await page.locator('#chk-citations').check();
    await page.locator('#chk-format').check();
    await expect(page.locator('#print-sheet')).toBeHidden();
    await stubPrint(page);

    const printButton = page.locator('#print-checklist-btn');
    await printButton.click();
    await expect(printButton).toBeFocused();
    const snapshot = await page.evaluate(() => window.__printSnapshot);
    expect(await page.evaluate(() => window.__printCalls)).toBe(1);
    expect(snapshot.sheetDisplay).toBe('none');
    expect(snapshot.appDisplay).not.toBe('none');
    expect(snapshot.controls).toBe(0);
    expect(snapshot.sheetText).toContain('Suite Integrada Max Software — Espacio del Paralegal');
    expect(snapshot.sheetText).toContain('Control de calidad de entrega');
    expect(snapshot.sheetText).toContain('Caso de trabajo: EXP-2026-001');
    expect(snapshot.sheetText).toContain('☑ Marcada — Citas verificadas contra los recaudos originales');
    expect(snapshot.sheetText).toContain('☑ Marcada — Formato DOCX/PDF preservado');
    expect(snapshot.sheetText).toContain('☐ Sin marcar — Archivo registrado en el Índice Maestro');
    expect(snapshot.sheetText).toContain('Estado: Pendiente');
    expect(snapshot.sheetText).toContain('La IA propone; el paralegal verifica; el abogado firma.');
    expect(snapshot.sheetText).toContain('Vista demostrativa · El portal no almacena datos de expedientes');
    expect(snapshot.sheetText).toContain(
      'Este documento de control de la sesión no sustituye el reporte oficial de entrega ni la aprobación del abogado supervisor.'
    );

    // Cancelar la impresión conserva casillas, estado y foco.
    expect(await page.locator('#chk-citations').isChecked()).toBe(true);
    expect(await page.locator('#chk-format').isChecked()).toBe(true);
    expect(await page.locator('#chk-index').isChecked()).toBe(false);
    await expect(page.locator('#ready-status')).toHaveText('Estado: Pendiente');
    await expect(printButton).toBeFocused();

    // Con el caso listo: tres casillas marcadas y estado Listo para abogado.
    await page.locator('#chk-index').check();
    await page.locator('#mark-ready-btn').click();
    await printButton.click();
    const readySnapshot = await page.evaluate(() => window.__printSnapshot);
    expect(readySnapshot.sheetText).toContain('☑ Marcada — Citas verificadas contra los recaudos originales');
    expect(readySnapshot.sheetText).toContain('☑ Marcada — Formato DOCX/PDF preservado');
    expect(readySnapshot.sheetText).toContain('☑ Marcada — Archivo registrado en el Índice Maestro');
    expect(readySnapshot.sheetText).toContain('Estado: Listo para abogado');
    expect(readySnapshot.sheetText).toContain('no sustituye el reporte oficial');
    await expect(printButton).toBeFocused();

    // Sin código de caso también escribe «Sin código de caso».
    await page.reload();
    await page.locator('[data-profile="asistente"]').click();
    await page.waitForSelector('#stage-heading');
    await goStage(page, 'entrega');
    await stubPrint(page);
    await page.locator('#print-checklist-btn').click();
    const noCaseSnapshot = await page.evaluate(() => window.__printSnapshot);
    expect(noCaseSnapshot.sheetText).toContain('Caso de trabajo: Sin código de caso');
    expect(noCaseSnapshot.sheetText).toContain('Estado: Pendiente');
    expect(noCaseSnapshot.sheetText).toContain('☐ Sin marcar — Citas verificadas contra los recaudos originales');
  });

  test('impresión en PDF: una sola página A4 con dos casillas y con el caso listo', async ({ page, browserName }) => {
    test.skip(browserName !== 'chromium', 'page.pdf solo está disponible en Chromium');
    await enterAssistente(page);
    await fillNaming(page);
    await goStage(page, 'entrega');
    await page.locator('#chk-citations').check();
    await page.locator('#chk-format').check();
    await stubPrint(page);
    await page.locator('#print-checklist-btn').click();

    const firstPdf = await page.pdf({ format: 'A4', preferCSSPageSize: true, printBackground: true });
    const firstText = firstPdf.toString('latin1');
    expect(countPdfPages(firstPdf)).toBe(1);
    const mediaBox = firstText.match(/\/MediaBox\s*\[\s*([\d.]+)\s+([\d.]+)\s+([\d.]+)\s+([\d.]+)\s*\]/);
    expect(mediaBox).not.toBeNull();
    const width = Number(mediaBox[3]);
    const height = Number(mediaBox[4]);
    expect(width).toBeGreaterThan(590);
    expect(width).toBeLessThan(600);
    expect(height).toBeGreaterThan(835);
    expect(height).toBeLessThan(850);
    expect(width).toBeLessThan(height);

    await page.locator('#chk-index').check();
    await page.locator('#mark-ready-btn').click();
    await page.locator('#print-checklist-btn').click();
    const readyPdf = await page.pdf({ format: 'A4', preferCSSPageSize: true, printBackground: true });
    expect(countPdfPages(readyPdf)).toBe(1);
  });
});
