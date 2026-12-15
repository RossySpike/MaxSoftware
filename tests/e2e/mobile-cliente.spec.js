'use strict';

const { test, expect } = require('@playwright/test');
const {
  gotoPortal, configure, watchErrors, enterProfile, enterAssistente,
  goStage, fillNaming, installClipboardMock, VALID_CONFIG
} = require('./helpers.cjs');

test.describe('Viewport móvil para la vista del Cliente', () => {
  test('Cliente móvil: legible, operable sin desplazamiento horizontal y con popup aislado', async ({ page, context }) => {
    const errors = watchErrors(page);
    await configure(page, VALID_CONFIG);
    await installClipboardMock(page);
    await context.route('https://tools.example.test/**', (route) => route.fulfill({
      status: 200,
      contentType: 'text/html',
      body: '<!doctype html><html><body><h1>Formulario móvil</h1></body></html>'
    }));
    await gotoPortal(page);
    await expect(page.locator('.demo-notice')).toBeVisible();
    await expect(page.locator('.motto')).toBeVisible();
    await enterProfile(page, 'cliente');

    await expect(page.locator('#contenido h1')).toHaveText('Solicitud de consulta legal');
    await expect(page.locator('.client-lead')).toBeVisible();
    await expect(page.locator('.client-note')).toBeVisible();
    await expect(page.locator('#change-profile-btn')).toBeVisible();
    const metrics = await page.evaluate(() => {
      const link = document.querySelector('a[data-config-key="formulario"]');
      const rect = link.getBoundingClientRect();
      const styles = getComputedStyle(link);
      return {
        overflow: document.documentElement.scrollWidth - window.innerWidth,
        linkWidth: rect.width,
        linkHeight: rect.height,
        linkFontSize: parseFloat(styles.fontSize),
        bodyFontSize: parseFloat(getComputedStyle(document.body).fontSize),
        leadFontSize: parseFloat(getComputedStyle(document.querySelector('.client-lead')).fontSize),
        changeHeight: document.querySelector('#change-profile-btn').getBoundingClientRect().height
      };
    });
    expect(metrics.overflow).toBeLessThanOrEqual(1);
    expect(metrics.linkWidth).toBeGreaterThanOrEqual(44);
    expect(metrics.linkHeight).toBeGreaterThanOrEqual(44);
    expect(metrics.linkFontSize).toBeGreaterThanOrEqual(16);
    expect(metrics.bodyFontSize).toBeGreaterThanOrEqual(16);
    expect(metrics.leadFontSize).toBeGreaterThanOrEqual(16);
    expect(metrics.changeHeight).toBeGreaterThanOrEqual(44);

    const popupPromise = context.waitForEvent('page');
    await page.locator('a[data-config-key="formulario"]').click();
    const popup = await popupPromise;
    await popup.waitForLoadState('domcontentloaded');
    await expect(popup).toHaveURL(VALID_CONFIG.formulario);
    expect(await popup.evaluate(() => window.opener)).toBeNull();
    await popup.close();
    await expect(page).toHaveURL(/#\/cliente$/);

    // El resto de funciones locales sigue operativo en el mismo viewport móvil.
    await page.locator('#change-profile-btn').click();
    await enterProfile(page, 'asistente');
    await fillNaming(page);
    await expect(page.locator('#case-code')).toHaveText('EXP-2026-001');
    await goStage(page, 'analisis');
    await page.locator('[data-copy-prompt="p1"]').click();
    await expect(page.locator('[data-prompt-feedback="p1"]')).toHaveText('Prompt copiado.');
    await goStage(page, 'entrega');
    for (const id of ['#chk-citations', '#chk-format', '#chk-index']) {
      await page.locator(id).check();
    }
    await page.locator('#mark-ready-btn').click();
    await expect(page.locator('#ready-status')).toHaveText('Estado: Listo para abogado');
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    expect(overflow).toBeLessThanOrEqual(1);
    expect(errors.pageErrors).toEqual([]);
  });
});
