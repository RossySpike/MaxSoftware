'use strict';

const { test, expect } = require('@playwright/test');
const Content = require('../../portal/content.js');
const {
  gotoPortal, configure, watchErrors, enterAssistente, goStage,
  fillNaming, installClipboardMock, trackRequests, VALID_CONFIG
} = require('./helpers.cjs');

const PROMPT_BY_ID = Object.fromEntries(Content.PROMPTS.map((prompt) => [prompt.id, prompt]));

test.describe('Biblioteca de prompts: estado, verificación y copia', () => {
  test('etiquetas de respaldo visibles y «Qué verificar» consultable sin alterar estado', async ({ page }) => {
    const errors = watchErrors(page);
    await enterAssistente(page, 'analisis');

    for (const processId of ['P1', 'P2', 'P3', 'P4']) {
      const card = page.locator(`#card-${processId}`);
      await expect(card.locator('.prompt-status-backup')).toBeVisible();
      await expect(card.locator('.prompt-status-backup')).toHaveText(
        'Versión de respaldo · Pendiente de validar en Prudencia.ai'
      );
      await expect(card.locator('.prompt-status-validated')).toHaveCount(0);
      await expect(card.locator('details.verify-details')).not.toHaveAttribute('open', '');
    }

    const p3 = page.locator('#card-P3');
    await p3.locator('details.verify-details summary').click();
    const content = p3.locator('.verify-content');
    await expect(content).toBeVisible();
    await expect(content).toContainText(PROMPT_BY_ID.p3.whenToUse);
    await expect(content).toContainText(PROMPT_BY_ID.p3.expectedOutput);
    for (const item of PROMPT_BY_ID.p3.verify) {
      await expect(content).toContainText(item);
    }
    await expect(content).toContainText('Versión de respaldo: pendiente de validar en Prudencia.ai.');
    await expect(page).toHaveURL(/#\/espacio\/analisis$/);
    await expect(p3.locator('input[type="checkbox"]')).not.toBeChecked();
    await expect(p3.locator('.status-pill')).toContainText('Pendiente');

    await goStage(page, 'entrega');
    const p7 = page.locator('#card-P7');
    await expect(p7.locator('.prompt-status-backup')).toHaveText(
      'Versión de respaldo · Pendiente de validar en Prudencia.ai'
    );
    await p7.locator('details.verify-details summary').click();
    await expect(p7.locator('.verify-content')).toContainText(PROMPT_BY_ID.p7.expectedOutput);
    for (const item of PROMPT_BY_ID.p7.verify) {
      await expect(p7.locator('.verify-content')).toContainText(item);
    }
    await expect(p7.locator('.verify-content')).toContainText('Versión de respaldo');
    await expect(page).toHaveURL(/#\/espacio\/entrega$/);
    expect(errors.pageErrors).toEqual([]);
  });

  test('cada tarjeta copia exactamente el texto de su plantilla, sin metadatos ni datos de sesión', async ({ page }) => {
    const popups = [];
    page.on('popup', (popup) => popups.push(popup));
    await installClipboardMock(page);
    await configure(page, VALID_CONFIG);
    const requests = trackRequests(page);
    await enterAssistente(page);
    await fillNaming(page, { surname: 'ApellidoPrivado' });
    await expect(page.locator('#case-code')).toHaveText('EXP-2026-001');
    await goStage(page, 'analisis');
    await page.waitForTimeout(100);
    const before = requests.length;

    const cases = [
      { processId: 'P1', promptId: 'p1' },
      { processId: 'P2', promptId: 'p2' },
      { processId: 'P3', promptId: 'p3' },
      { processId: 'P4', promptId: 'p4' }
    ];
    for (const { processId, promptId } of cases) {
      const card = page.locator(`#card-${processId}`);
      const button = card.locator(`[data-copy-prompt="${promptId}"]`);
      await expect(button).toHaveText('Copiar prompt');
      await button.click();
      await expect(card.locator(`[data-prompt-feedback="${promptId}"]`)).toHaveText('Prompt copiado.');
      await expect(page.locator('#anuncios')).toContainText('Prompt «' + PROMPT_BY_ID[promptId].title + '» copiado correctamente.');
      await expect(button).toBeFocused();
      const state = await page.evaluate(() => window.__copyState);
      const copied = state.writes[state.writes.length - 1];
      expect(copied).toBe(PROMPT_BY_ID[promptId].text);
      expect(copied).not.toContain(PROMPT_BY_ID[promptId].title);
      expect(copied).not.toContain('EXP-2026-001');
      expect(copied).not.toContain('ApellidoPrivado');
      expect(copied).not.toContain('Puntos de verificación');
      expect(copied).not.toContain('Versión de respaldo');
    }

    await goStage(page, 'entrega');
    const p7button = page.locator('[data-copy-prompt="p7"]');
    await expect(p7button).toHaveText('Copiar prompt de lista de verificación');
    await p7button.click();
    await expect(page.locator('[data-prompt-feedback="p7"]')).toHaveText('Prompt copiado.');
    await expect(p7button).toBeFocused();
    const finalState = await page.evaluate(() => window.__copyState);
    expect(finalState.writes.length).toBe(5);
    expect(finalState.writes[4]).toBe(PROMPT_BY_ID.p7.text);
    expect(finalState.writes[4]).not.toContain('EXP-2026-001');
    expect(finalState.reads).toBe(0);

    await page.waitForTimeout(150);
    expect(requests.length).toBe(before);
    expect(popups).toEqual([]);
    await expect(page).toHaveURL(/#\/espacio\/entrega$/);
  });

  test('fallo del portapapeles muestra el texto completo seleccionable sin falso éxito', async ({ page }) => {
    await installClipboardMock(page, { fail: true, execResult: false });
    await enterAssistente(page, 'analisis');
    const p2 = page.locator('#card-P2');
    const button = p2.locator('[data-copy-prompt="p2"]');
    await button.click();
    await expect(p2.locator('[data-prompt-feedback="p2"]')).toContainText('No se pudo copiar automáticamente');
    await expect(p2.locator('[data-prompt-feedback="p2"]')).not.toContainText('Prompt copiado.');
    await expect(page.locator('#anuncios')).toContainText('No se pudo copiar el prompt automáticamente');
    await expect(page.locator('#anuncios')).not.toContainText('copiado correctamente');

    const fallback = page.locator('[data-prompt-fallback="p2"]');
    await expect(fallback).toBeVisible();
    await expect(fallback).toHaveText(PROMPT_BY_ID.p2.text);
    const fallbackStyle = await fallback.evaluate((el) => {
      const style = getComputedStyle(el);
      return { userSelect: style.userSelect, overflowWrap: style.overflowWrap };
    });
    expect(fallbackStyle.userSelect).toBe('text');
    expect(['anywhere', 'break-word']).toContain(fallbackStyle.overflowWrap);
    await expect(button).toBeFocused();
    const state = await page.evaluate(() => window.__copyState);
    expect(state.writes).toEqual([]);
    expect(state.execCalls.length).toBe(1);

    // También en P7 el respaldo queda visible.
    await goStage(page, 'entrega');
    await page.locator('[data-copy-prompt="p7"]').click();
    await expect(page.locator('[data-prompt-fallback="p7"]')).toBeVisible();
    await expect(page.locator('[data-prompt-fallback="p7"]')).toHaveText(PROMPT_BY_ID.p7.text);
    await expect(page.locator('[data-prompt-feedback="p7"]')).not.toContainText('Prompt copiado.');
  });

  test('plantilla marcada como validada muestra la etiqueta correspondiente (lógica condicional)', async ({ page }) => {
    await enterAssistente(page, 'analisis');
    await page.evaluate(() => {
      const prompt = window.MAX_HUB_CONTENT.PROMPTS.find((item) => item.id === 'p1');
      prompt.status = 'validada';
    });
    await goStage(page, 'analisis');
    const p1 = page.locator('#card-P1');
    await expect(p1.locator('.prompt-status-validated')).toHaveText('Prompt validado');
    await expect(p1.locator('.prompt-status-backup')).toHaveCount(0);
    await expect(p1.locator('.respaldo-warning')).toHaveCount(0);
    const p2 = page.locator('#card-P2');
    await expect(p2.locator('.prompt-status-backup')).toHaveText(
      'Versión de respaldo · Pendiente de validar en Prudencia.ai'
    );
  });
});
