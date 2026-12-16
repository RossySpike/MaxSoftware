'use strict';

const { test, expect } = require('@playwright/test');
const Content = require('../../portal/content.js');
const {
  gotoPortal, enterProfile, enterAssistente, goStage
} = require('./helpers.cjs');

const FLOW_ORDER = ['P5', 'P6', 'P1', 'P2', 'P3', 'P4', 'P7'];
const PROCESS_TITLES = FLOW_ORDER.map((id) => {
  const process = Content.PROCESSES.find((item) => item.id === id);
  return process ? process.title : '';
});
const FORBIDDEN_VISIBLE = /RF-|RNF-|ACT-|prudencia\.ia/;

async function visibleTextWithoutNaming(page) {
  return page.evaluate(() => {
    const clone = document.body.cloneNode(true);
    const naming = clone.querySelector('#naming-assistant');
    if (naming) naming.remove();
    const skip = clone.querySelector('.skip-link');
    if (skip) skip.remove();
    return clone.innerText || '';
  });
}

test.describe('Flujo de valor P5→P6→P1→P2→P3→P4→retorno→P7', () => {
  test('consistencia de datos: pasos, herramientas, retorno y sin cadenas prohibidas', () => {
    expect(Content.VALUE_FLOW).toBeTruthy();
    const flow = Content.VALUE_FLOW;

    expect(flow.title).toBe('Flujo de valor');
    expect(flow.steps.map((step) => step.id)).toEqual(FLOW_ORDER);
    expect(Content.PROCESSES.map((process) => process.id)).toEqual(FLOW_ORDER);

    flow.steps.forEach((step, index) => {
      const process = Content.PROCESSES.find((item) => item.id === step.id);
      expect(process, 'proceso inexistente: ' + step.id).toBeTruthy();
      expect(step.number).toBe(index + 1);
      expect(step.title).toBe(process.title);
      expect(step.tools).toEqual(process.tools);
    });
    expect(flow.steps.find((step) => step.id === 'P7').tools).toEqual(['CryptPad', 'Prudencia.ai']);

    expect(flow.returnStep.processId).toBe('P6');
    expect(flow.returnStep.folder).toBe('04_Borradores_Escritos');
    expect(flow.returnStep.tool).toBe('CryptPad');
    expect(flow.returnStep.after).toBe('P4');
    expect(flow.returnStep.before).toBe('P7');

    expect(flow.overviewStages.map((stage) => stage.id)).toEqual(['admision', 'analisis', 'entrega']);
    expect(flow.overviewStages.map((stage) => stage.tools)).toEqual([
      ['CryptPad'],
      ['Prudencia.ai'],
      ['CryptPad', 'Prudencia.ai']
    ]);
    expect(flow.overviewStages.flatMap((stage) => stage.processTitles)).toEqual(PROCESS_TITLES);
    expect(flow.close).toContain('Listo para abogado');
    expect(flow.close).toContain('fuera del portal');

    const serialized = JSON.stringify(flow);
    expect(serialized).not.toMatch(/RF-|RNF-|ACT-|prudencia\.ia/);
    expect(serialized).not.toContain('firmar');
    expect(serialized).not.toContain('María Elena');
    expect(serialized).not.toContain('Logística del Sur');
    expect(serialized).not.toContain('INSP-CCS-2026-4419');
    expect(serialized).not.toContain('EXP-2026-001');
    expect(serialized).not.toContain('Gómez');
  });

  test('perfil: resumen estático de tres etapas, siete procesos, retorno y cierre', async ({ page }) => {
    await gotoPortal(page);
    const overview = page.locator('#value-overview');
    await expect(overview).toBeVisible();
    await expect(page.getByRole('region', { name: 'Flujo de valor' })).toBeVisible();
    await expect(overview).toHaveAttribute('aria-labelledby', 'value-overview-heading');
    await expect(page.locator('#value-overview-heading')).toHaveText('Flujo de valor');

    const stages = overview.locator('.overview-stage');
    await expect(stages).toHaveCount(3);
    expect(await stages.evaluateAll((els) => els.map((el) => el.getAttribute('data-overview-stage'))))
      .toEqual(['admision', 'analisis', 'entrega']);
    await expect(overview.locator('.overview-stage h3')).toHaveText([
      'Admisión y Expediente', 'Análisis Jurídico IA', 'Control y Entrega'
    ]);
    await expect(overview.locator('.overview-process-list li')).toHaveText(PROCESS_TITLES);

    const badges = overview.locator('.tool-badge');
    await expect(badges).toHaveCount(4);
    await expect(badges).toHaveText(['CryptPad', 'Prudencia.ai', 'CryptPad', 'Prudencia.ai']);
    expect(await badges.evaluateAll((els) => els.map((el) => el.getAttribute('data-tool'))))
      .toEqual(['CryptPad', 'Prudencia.ai', 'CryptPad', 'Prudencia.ai']);

    const returnNote = overview.locator('.value-overview-return');
    await expect(returnNote).toContainText('Retorno al expediente');
    await expect(returnNote).toContainText('04_Borradores_Escritos');
    await expect(returnNote).toContainText('CryptPad');
    await expect(returnNote.locator('code')).toHaveText('04_Borradores_Escritos');

    const close = overview.locator('.value-overview-close');
    await expect(close).toContainText('Listo para abogado');
    await expect(close).toContainText('aprobación');
    await expect(close).toContainText('firma');
    await expect(close).toContainText('fuera del portal');

    // Sección puramente estática: sin controles, enlaces ni formularios.
    await expect(overview.locator('a, button, input, select, textarea, form, [tabindex]')).toHaveCount(0);

    const profileText = await page.locator('#contenido').innerText();
    expect(profileText).not.toMatch(FORBIDDEN_VISIBLE);
    expect(profileText).not.toMatch(/\bP[1-7]\b/);
    expect(profileText.toLowerCase()).not.toContain('firmar');
  });

  test('espacio de trabajo: flujo visible en las tres etapas, retorno entre P4 y P7 y sin desbordamiento', async ({ page }) => {
    await enterAssistente(page);

    for (const stageId of ['admision', 'analisis', 'entrega']) {
      await goStage(page, stageId);
      const flow = page.locator('#value-flow');
      await expect(flow).toBeVisible();
      await expect(page.getByRole('region', { name: 'Flujo de valor' })).toBeVisible();
      await expect(flow).toHaveAttribute('aria-labelledby', 'value-flow-heading');
      await expect(page.locator('#value-flow-heading')).toHaveText('Flujo de valor');

      const steps = flow.locator('.value-step');
      await expect(steps).toHaveCount(7);
      const stepIds = await steps.evaluateAll((els) => els.map((el) => el.getAttribute('data-flow-step')));
      expect(stepIds).toEqual(FLOW_ORDER);
      await expect(flow.locator('.value-step-title')).toHaveText(PROCESS_TITLES);

      const allItems = flow.locator('.value-flow-list > li');
      await expect(allItems).toHaveCount(8);
      const order = await allItems.evaluateAll((els) => els.map((el) => {
        const step = el.getAttribute('data-flow-step');
        const ret = el.getAttribute('data-flow-return');
        if (step) return step;
        if (ret) return 'return:' + ret;
        return 'unknown';
      }));
      expect(order).toEqual(['P5', 'P6', 'P1', 'P2', 'P3', 'P4', 'return:P6', 'P7']);

      const returnStep = flow.locator('.value-return[data-flow-return="P6"]');
      await expect(returnStep).toHaveCount(1);
      await expect(returnStep).toBeVisible();
      await expect(returnStep).toContainText('Retorno al expediente');
      await expect(returnStep).toContainText('04_Borradores_Escritos');
      await expect(returnStep).toContainText('CryptPad');
      await expect(returnStep.locator('code')).toHaveText('04_Borradores_Escritos');
      const between = await page.evaluate(() => {
        const list = document.querySelector('#value-flow .value-flow-list');
        const items = Array.from(list.children);
        const indexOf = (selector) => items.findIndex((el) => el.matches(selector));
        return {
          p4: indexOf('[data-flow-step="P4"]'),
          ret: indexOf('[data-flow-return="P6"]'),
          p7: indexOf('[data-flow-step="P7"]')
        };
      });
      expect(between.p4).toBeLessThan(between.ret);
      expect(between.ret).toBeLessThan(between.p7);

      // Insignias por paso derivadas de PROCESSES.
      const stepBadges = await flow.locator('.value-step').evaluateAll((els) => els.map((el) => ({
        step: el.getAttribute('data-flow-step'),
        tools: Array.from(el.querySelectorAll('.tool-badge')).map((badge) => ({
          text: badge.textContent.trim(),
          tool: badge.getAttribute('data-tool')
        }))
      })));
      stepBadges.forEach((entry) => {
        const expected = Content.PROCESSES.find((process) => process.id === entry.step).tools;
        expect(entry.tools.map((item) => item.text)).toEqual(expected);
        expect(entry.tools.map((item) => item.tool)).toEqual(expected);
      });

      await expect(flow.locator('.value-flow-close')).toContainText('Listo para abogado');
      await expect(flow.locator('.value-flow-close')).toContainText('fuera del portal');

      // Sin controles nuevos dentro del flujo.
      await expect(flow.locator('a, button, input, select, textarea, form, [tabindex]')).toHaveCount(0);

      // Sin códigos técnicos, dominio incorrecto ni P1–P7 visibles fuera del asistente.
      const visible = await visibleTextWithoutNaming(page);
      expect(visible).not.toMatch(FORBIDDEN_VISIBLE);
      expect(visible).not.toMatch(/\bP[1-7]\b/);
      expect((await flow.innerText()).toLowerCase()).not.toContain('firmar');
    }

    // Reflujo a 360 px en las tres etapas, manteniendo el flujo visible.
    await page.setViewportSize({ width: 360, height: 740 });
    for (const stageId of ['admision', 'analisis', 'entrega']) {
      await goStage(page, stageId);
      const flow = page.locator('#value-flow');
      await expect(flow).toBeVisible();
      const metrics = await page.evaluate(() => ({
        scrollWidth: document.documentElement.scrollWidth,
        innerWidth: window.innerWidth
      }));
      expect(metrics.scrollWidth).toBeLessThanOrEqual(metrics.innerWidth + 1);
    }
  });
});
