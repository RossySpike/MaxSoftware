'use strict';

const { test, expect } = require('@playwright/test');
const Content = require('../../portal/content.js');
const {
  gotoPortal, configure, watchErrors, enterProfile, enterAssistente,
  goStage, installClipboardMock, trackRequests, VALID_CONFIG
} = require('./helpers.cjs');

const STAGE_TITLES = ['Admisión y Expediente', 'Análisis Jurídico IA', 'Control y Entrega'];
const PROCESS_TITLES = [
  'Admisión y registro del cliente',
  'Gestión y organización del expediente',
  'Análisis de la entrevista inicial',
  'Cronología y resumen',
  'Revisión formal de contratos',
  'Redacción asistida de borradores',
  'Control, seguimiento de plazos y entrega'
];

test.describe('Guía de etapas, procesos y mapa', () => {
  test('inventario exacto: siete tarjetas únicas en distribución 2/4/1', async ({ page }) => {
    await enterAssistente(page);
    const ids = [];
    const counts = [];
    await expect(page.locator('#stage-heading')).toHaveText(STAGE_TITLES[0]);
    await expect(page.locator('.process-card')).toHaveCount(2);
    ids.push(...await page.locator('.process-card').evaluateAll((els) => els.map((el) => el.getAttribute('data-process'))));
    counts.push(await page.locator('.process-card').count());

    await goStage(page, 'analisis');
    await expect(page.locator('#stage-heading')).toHaveText(STAGE_TITLES[1]);
    await expect(page.locator('.process-card')).toHaveCount(4);
    ids.push(...await page.locator('.process-card').evaluateAll((els) => els.map((el) => el.getAttribute('data-process'))));
    counts.push(await page.locator('.process-card').count());

    await goStage(page, 'entrega');
    await expect(page.locator('#stage-heading')).toHaveText(STAGE_TITLES[2]);
    await expect(page.locator('.process-card')).toHaveCount(1);
    ids.push(...await page.locator('.process-card').evaluateAll((els) => els.map((el) => el.getAttribute('data-process'))));
    counts.push(await page.locator('.process-card').count());

    expect(counts).toEqual([2, 4, 1]);
    expect(ids).toEqual(['P5', 'P6', 'P1', 'P2', 'P3', 'P4', 'P7']);
    expect(new Set(ids).size).toBe(7);

    // Mapa: mismos siete procesos, agrupados en tres etapas y sin duplicados.
    await expect(page.locator('.map-group')).toHaveCount(3);
    await expect(page.locator('.map-process')).toHaveCount(7);
    const mapIds = await page.locator('.map-process').evaluateAll((els) => els.map((el) => el.getAttribute('data-map-process')));
    expect(mapIds).toEqual(['P5', 'P6', 'P1', 'P2', 'P3', 'P4', 'P7']);
    await expect(page.locator('.map-stage-label')).toContainText(STAGE_TITLES);
    expect(new Set(mapIds).size).toBe(7);
  });

  test('tarjetas P1–P4: insignia, doble acción y «Qué verificar» consultable', async ({ page }) => {
    const errors = watchErrors(page);
    await enterAssistente(page, 'analisis');
    const promptByProcess = {
      P1: 'p1', P2: 'p2', P3: 'p3', P4: 'p4'
    };
    const cards = page.locator('.process-card');
    await expect(cards).toHaveCount(4);
    await expect(page.locator('.process-card .process-title')).toHaveText(PROCESS_TITLES.slice(2, 6));

    for (const processId of ['P1', 'P2', 'P3', 'P4']) {
      const card = page.locator(`#card-${processId}`);
      await expect(card.locator('.tool-badge')).toHaveText(['Prudencia.ai']);
      await expect(card.locator('.process-icon svg')).toHaveCount(1);
      await expect(card.locator('.status-pill')).toContainText('Pendiente');
      await expect(card.locator('.status-pill svg')).toHaveCount(1);
      const copy = card.locator(`[data-copy-prompt="${promptByProcess[processId]}"]`);
      await expect(copy).toHaveText('Copiar prompt');
      await expect(copy).toHaveClass(/btn-primary/);
      const prudencia = card.locator('button[data-config-key="prudencia"]');
      await expect(prudencia).toContainText('Abrir espacio en Prudencia.ai');
      await expect(card.locator('details.verify-details summary')).toHaveText('Qué verificar');
      await expect(card.locator('details.verify-details')).not.toHaveAttribute('open', '');
    }

    // Detalle P3 consultable sin salir de la etapa ni alterar estado.
    const p3 = page.locator('#card-P3');
    await p3.locator('details.verify-details summary').click();
    await expect(p3.locator('details.verify-details')).toHaveAttribute('open', '');
    const promptP3 = Content.PROMPTS.find((p) => p.id === 'p3');
    const detailText = await p3.locator('.verify-content').innerText();
    expect(detailText).toContain(promptP3.whenToUse);
    expect(detailText).toContain(promptP3.expectedOutput);
    promptP3.verify.forEach((item) => expect(detailText).toContain(item));
    expect(detailText).toContain('Versión de respaldo');
    await expect(page).toHaveURL(/#\/espacio\/analisis$/);
    await expect(p3.locator('input[type="checkbox"]')).not.toBeChecked();
    await expect(page.locator('#case-code')).toHaveText('Sin código de caso');
    expect(errors.pageErrors).toEqual([]);
  });

  test('tarjetas P5, P6, P4 y P7: textos, acciones, subcarpetas y notas literales', async ({ page }) => {
    await enterAssistente(page);
    const p5 = page.locator('#card-P5');
    await expect(p5.locator('.process-title')).toHaveText(PROCESS_TITLES[0]);
    await expect(p5.locator('.process-description')).toHaveText('Registra la solicitud y el consentimiento en el formulario cifrado.');
    await expect(p5.locator('.tool-badge')).toHaveText(['CryptPad']);
    await expect(p5.locator('.process-actions')).toContainText('Abrir formulario de admisión');
    await expect(p5.locator('.process-note')).toContainText('formulario de admisión de CryptPad');

    const p6 = page.locator('#card-P6');
    await expect(p6.locator('.process-title')).toHaveText(PROCESS_TITLES[1]);
    await expect(p6.locator('.process-description')).toHaveText(
      'Organiza los recaudos en la carpeta cifrada y mantén actualizado el Índice Maestro.'
    );
    await expect(p6.locator('.tool-badge')).toHaveText(['CryptPad']);
    await expect(p6.locator('.process-actions .btn')).toHaveText([
      /Abrir carpeta del expediente/, /Abrir Índice Maestro/
    ]);
    const folders = [
      '01_Admision', '02_Recaudos_Probatorios', '03_Analisis_IA',
      '04_Borradores_Escritos', '05_Plantillas_Institucionales'
    ];
    await expect(p6.locator('.folder-list code')).toHaveText(folders);
    await expect(p6.locator('.folder-note')).toHaveText(
      'Referencia de la estructura en CryptPad; el portal no crea ni modifica carpetas.'
    );
    await expect(p6.locator('.folder-reference a, .folder-reference button, .folder-reference input, .folder-reference select')).toHaveCount(0);

    // P4: nota de retorno y acción de apertura.
    await goStage(page, 'analisis');
    const p4 = page.locator('#card-P4');
    await expect(p4.locator('.process-title')).toHaveText(PROCESS_TITLES[5]);
    await expect(p4.locator('.process-note')).toContainText('04_Borradores_Escritos');
    await expect(p4.locator('.process-note')).toContainText('DOCX');
    await expect(p4.locator('input[type="file"], a[download]')).toHaveCount(0);

    // P7: insignias, cinco acciones en orden y nota de plazos.
    await goStage(page, 'entrega');
    const p7 = page.locator('#card-P7');
    await expect(p7.locator('.process-title')).toHaveText(PROCESS_TITLES[6]);
    await expect(p7.locator('.process-description')).toHaveText(
      'Da seguimiento al estado, vigila los plazos y consolida la entrega al abogado supervisor.'
    );
    await expect(p7.locator('.tool-badge')).toHaveText(['CryptPad', 'Prudencia.ai']);
    const actions = await p7.locator('.process-actions .btn').evaluateAll((els) => els.map((el) => ({
      tag: el.tagName,
      key: el.getAttribute('data-config-key'),
      prompt: el.getAttribute('data-copy-prompt'),
      text: el.textContent.trim()
    })));
    expect(actions.map((action) => action.tag)).toEqual(['BUTTON', 'BUTTON', 'BUTTON', 'BUTTON', 'BUTTON']);
    expect(actions.map((action) => action.key || action.prompt)).toEqual([
      'kanban', 'calendario', 'borradores', 'p7', 'prudencia'
    ]);
    expect(actions[0].text).toContain('Abrir Tablero Kanban');
    expect(actions[1].text).toContain('Abrir Calendario de plazos');
    expect(actions[2].text).toContain('Abrir carpeta 04_Borradores_Escritos');
    expect(actions[3].text).toBe('Copiar prompt de lista de verificación');
    expect(actions[4].text).toContain('Abrir espacio en Prudencia.ai');
    await expect(p7.locator('.process-note')).toHaveText(
      'Las alertas preventivas de 72 horas se configuran y revisan en el Calendario de CryptPad.'
    );
  });

  test('mapa disponible en las tres etapas, lateral de 260 px y details cerrado en móvil', async ({ page }) => {
    await enterAssistente(page);
    for (const stage of ['admision', 'analisis', 'entrega']) {
      await goStage(page, stage);
      const map = page.locator('#process-map');
      await expect(map).toBeVisible();
      await expect(map).toHaveAttribute('open', '');
      await expect(page.locator('.map-group')).toHaveCount(3);
      await expect(page.locator('.map-process')).toHaveCount(7);
      const currentGroup = page.locator('.map-group.is-current');
      await expect(currentGroup).toHaveCount(1);
      await expect(currentGroup).toHaveAttribute('aria-current', 'true');
      await expect(currentGroup.locator('.map-stage-label')).toContainText(STAGE_TITLES[['admision', 'analisis', 'entrega'].indexOf(stage)]);
      const box = await page.locator('#process-map').boundingBox();
      expect(Math.abs(box.width - 260)).toBeLessThanOrEqual(2);
    }

    await page.setViewportSize({ width: 800, height: 900 });
    await page.reload();
    await page.locator('[data-profile="asistente"]').click();
    await page.waitForSelector('#process-map');
    const map = page.locator('#process-map');
    await expect(map).not.toHaveAttribute('open', '');
    await map.locator('summary').click();
    await expect(map).toHaveAttribute('open', '');
  });

  test('salto desde el mapa a la etapa 2 con foco en la tarjeta, y cambio de etapa enfoca su encabezado', async ({ page }) => {
    await enterAssistente(page);
    const target = page.locator('.map-process[data-map-process="P3"]');
    await target.click();
    await expect(page).toHaveURL(/#\/espacio\/analisis$/);
    await expect(page.locator('#stage-heading')).toHaveText('Análisis Jurídico IA');
    await expect(page.locator('#process-title-P3')).toBeFocused();
    await expect(page.locator('#card-P3')).toBeVisible();

    await page.locator('[data-stage-link="entrega"]').click();
    await expect(page).toHaveURL(/#\/espacio\/entrega$/);
    await expect(page.locator('#stage-heading')).toBeFocused();
    await expect(page.locator('#stage-heading')).toHaveText('Control y Entrega');
    await expect(page.locator('[data-stage-link="entrega"]')).toHaveClass(/is-active/);
    await expect(page.locator('[data-stage-link="entrega"]')).toHaveAttribute('aria-current', 'step');
    await expect(page.locator('[data-stage-link="admision"]')).not.toHaveAttribute('aria-current', 'step');
  });

  test('progreso manual: marcar y desmarcar P2 actualiza píldora, mapa y contadores sin red', async ({ page }) => {
    const errors = watchErrors(page);
    const requests = trackRequests(page);
    await enterAssistente(page, 'analisis');
    await page.waitForTimeout(100);
    const before = requests.length;

    await expect(page.locator('#card-P2 .status-pill')).toContainText('Pendiente');
    await expect(page.locator('[data-stage-link="analisis"] .stage-count')).toHaveText('0 de 4');
    await expect(page.locator('#progress-P2')).not.toBeChecked();
    const help = page.locator('#card-P2 .progress-toggle');

    await help.click();
    expect(await page.locator('#progress-P2').isChecked()).toBe(true);
    await expect(page.locator('#card-P2 .status-pill')).toContainText('Hecho');
    await expect(page.locator('#card-P2 .status-pill svg')).toHaveCount(1);
    await expect(page.locator('.map-process[data-map-process="P2"] .map-process-status')).toHaveText('Hecho');
    await expect(page.locator('[data-stage-link="analisis"] .stage-count')).toHaveText('1 de 4');
    await expect(page.locator('.map-group').nth(1).locator('.map-counter')).toHaveText('1 de 4');
    await expect(page.locator('#anuncios')).toContainText('Hecho en esta sesión');
    await expect(page.locator('#progress-P2')).toBeFocused();

    await page.locator('#progress-P2').uncheck();
    await expect(page.locator('#card-P2 .status-pill')).toContainText('Pendiente');
    await expect(page.locator('.map-process[data-map-process="P2"] .map-process-status')).toHaveText('Pendiente');
    await expect(page.locator('[data-stage-link="analisis"] .stage-count')).toHaveText('0 de 4');
    expect(await page.locator('#progress-P2').isChecked()).toBe(false);

    await page.waitForTimeout(150);
    expect(requests.length).toBe(before);
    expect(errors.pageErrors).toEqual([]);
  });

  test('guía no bloqueante y ausencia de funciones clonadas', async ({ page }) => {
    await configure(page, VALID_CONFIG);
    await installClipboardMock(page);
    await enterAssistente(page);

    // Etapa 1 accesible sin progreso; nomenclatura operativa.
    await expect(page.locator('#card-P5')).toBeVisible();
    await expect(page.locator('#naming-assistant')).toBeVisible();

    // Etapa 2 accesible sin progreso; los cuatro prompts se pueden copiar.
    await goStage(page, 'analisis');
    for (const id of ['p1', 'p2', 'p3', 'p4']) {
      await page.locator(`[data-copy-prompt="${id}"]`).click();
      await expect(page.locator(`[data-prompt-feedback="${id}"]`)).toHaveText('Prompt copiado.');
    }
    // Etapa 3 accesible sin progreso; checklist presente.
    await goStage(page, 'entrega');
    await expect(page.locator('#quality-checklist')).toBeVisible();
    await expect(page.locator('#card-P7')).toBeVisible();
    await expect(page.locator('[data-copy-prompt="p7"]')).toBeEnabled();

    // Sin tableros, calendarios, exploradores, editores, chat ni carga de archivos propios.
    for (const stage of ['admision', 'analisis', 'entrega']) {
      await goStage(page, stage);
      const clones = await page.evaluate(() => ({
        grids: document.querySelectorAll('[role="grid"], table.calendar, .calendar-grid, .kanban-board, .file-tree, .editor, [contenteditable="true"]').length,
        fileInputs: document.querySelectorAll('input[type="file"]').length,
        textareas: document.querySelectorAll('textarea').length,
        chat: document.querySelectorAll('[class*="chat"], [id*="chat"]').length,
        forms: Array.from(document.forms).map((form) => ({ id: form.id, action: form.getAttribute('action') }))
      }));
      expect(clones.grids).toBe(0);
      expect(clones.fileInputs).toBe(0);
      expect(clones.textareas).toBe(0);
      expect(clones.chat).toBe(0);
      clones.forms.forEach((form) => {
        expect(form.id).toBe('naming-form');
        expect(form.action).toBeNull();
      });
    }
  });

  test('sin códigos técnicos ni P1–P7 visibles fuera del asistente de nomenclatura', async ({ page }) => {
    await enterAssistente(page);
    const forbiddenText = async () => {
      const visible = await page.evaluate(() => {
        const clone = document.body.cloneNode(true);
        const naming = clone.querySelector('#naming-assistant');
        if (naming) naming.remove();
        const skip = clone.querySelector('.skip-link');
        if (skip) skip.remove();
        return clone.innerText || '';
      });
      return visible;
    };
    const check = async () => {
      const text = await forbiddenText();
      expect(/RF-|RNF-|ACT-|prudencia\.ia/.test(text)).toBe(false);
      expect(/\bP[1-7]\b/.test(text)).toBe(false);
    };
    await check();
    await goStage(page, 'analisis');
    await check();
    await goStage(page, 'entrega');
    await check();
  });
});
