'use strict';

const { test, expect } = require('@playwright/test');
const {
  gotoPortal, watchErrors, enterProfile, enterAssistente, goStage, changeProfile
} = require('./helpers.cjs');

test.describe('Enrutador por hash, guardias e historial', () => {
  test('hash interno sin perfil activo redirige a la selección', async ({ page }) => {
    const errors = watchErrors(page);
    await gotoPortal(page, '#/espacio/analisis');
    await expect(page).toHaveURL(/#\/perfil$/);
    await expect(page.locator('#contenido h1')).toHaveText('¿Cómo vas a usar la suite?');
    await expect(page.locator('.profile-card')).toHaveCount(3);
    await expect(page.locator('#quality-checklist')).toHaveCount(0);
    expect(errors.pageErrors).toEqual([]);
  });

  test('hash desconocido muestra la selección sin pantalla en blanco ni error', async ({ page }) => {
    const errors = watchErrors(page);
    await gotoPortal(page, '#/ruta-que-no-existe');
    await expect(page).toHaveURL(/#\/perfil$/);
    await expect(page.locator('#contenido h1')).toBeVisible();
    await expect(page.locator('.profile-card')).toHaveCount(3);

    await enterProfile(page, 'asistente');
    await page.evaluate(() => { window.location.hash = '#/espacio/otra'; });
    await expect(page).toHaveURL(/#\/perfil$/);
    await expect(page.locator('#contenido h1')).toHaveText('¿Cómo vas a usar la suite?');
    expect(errors.pageErrors).toEqual([]);
  });

  test('cada perfil entra por su ruta fija y actualiza document.title', async ({ page }) => {
    await gotoPortal(page);
    const titles = new Set();
    titles.add(await page.title());

    await page.locator('[data-profile="cliente"]').click();
    await expect(page).toHaveURL(/#\/cliente$/);
    titles.add(await page.title());

    await changeProfile(page);
    await page.locator('[data-profile="asistente"]').click();
    await expect(page).toHaveURL(/#\/espacio\/admision$/);
    titles.add(await page.title());

    await goStage(page, 'analisis');
    titles.add(await page.title());
    await goStage(page, 'entrega');
    titles.add(await page.title());

    await changeProfile(page);
    await page.locator('[data-profile="abogado"]').click();
    await expect(page).toHaveURL(/#\/supervision$/);
    titles.add(await page.title());

    expect(titles.size).toBe(6);
    [...titles].forEach((title) => {
      expect(title).toContain('Suite Integrada Max Software');
      expect(title.length).toBeGreaterThan(10);
    });
  });

  test('Atrás y Adelante recorren vistas y etapas sin recargar la página', async ({ page }) => {
    await gotoPortal(page);
    await enterProfile(page, 'asistente');
    await page.evaluate(() => { window.__sessionMarker = 'sin-recarga'; });
    await goStage(page, 'analisis');
    await page.evaluate(() => { window.__stageMarker = 'analisis'; });

    await page.goBack();
    await expect(page).toHaveURL(/#\/espacio\/admision$/);
    await expect(page.locator('#stage-heading')).toHaveText('Admisión y Expediente');
    expect(await page.evaluate(() => window.__sessionMarker)).toBe('sin-recarga');

    await page.goBack();
    await expect(page).toHaveURL(/#\/perfil$/);
    await expect(page.locator('#contenido h1')).toHaveText('¿Cómo vas a usar la suite?');
    expect(await page.evaluate(() => window.__sessionMarker)).toBe('sin-recarga');

    await page.goForward();
    await expect(page).toHaveURL(/#\/espacio\/admision$/);
    await expect(page.locator('#stage-heading')).toHaveText('Admisión y Expediente');
    expect(await page.evaluate(() => window.__sessionMarker)).toBe('sin-recarga');

    await page.goForward();
    await expect(page).toHaveURL(/#\/espacio\/analisis$/);
    await expect(page.locator('#stage-heading')).toHaveText('Análisis Jurídico IA');
    expect(await page.evaluate(() => window.__sessionMarker)).toBe('sin-recarga');
    expect(await page.evaluate(() => window.__stageMarker)).toBe('analisis');
  });

  test('recargar reinicia la sesión y vuelve a la selección de perfil', async ({ page }) => {
    await enterAssistente(page, 'analisis');
    await page.locator('#progress-P2').check();
    await page.reload();
    await expect(page).toHaveURL(/#\/perfil$/);
    await expect(page.locator('#contenido h1')).toHaveText('¿Cómo vas a usar la suite?');
    await enterProfile(page, 'asistente');
    await expect(page.locator('#stage-heading')).toHaveText('Admisión y Expediente');
    expect(await page.locator('#progress-P5').isChecked()).toBe(false);
    await expect(page.locator('#case-code')).toHaveText('Sin código de caso');
    await goStage(page, 'analisis');
    expect(await page.locator('#progress-P2').isChecked()).toBe(false);
  });

  test('guards: rutas de otro perfil redirigen sin filtrar contenido', async ({ page }) => {
    const directRoutes = ['#/cliente', '#/espacio/admision', '#/espacio/analisis', '#/espacio/entrega', '#/supervision'];
    for (const hash of directRoutes) {
      await gotoPortal(page, hash);
      await expect(page).toHaveURL(/#\/perfil$/);
      await expect(page.locator('#contenido h1')).toHaveText('¿Cómo vas a usar la suite?');
      await expect(page.locator('.profile-card')).toHaveCount(3);
    }

    await enterProfile(page, 'cliente');
    await page.evaluate(() => { window.location.hash = '#/supervision'; });
    await expect(page).toHaveURL(/#\/perfil$/);
    await expect(page.locator('.supervision-card')).toHaveCount(0);

    await enterProfile(page, 'asistente');
    await page.evaluate(() => { window.location.hash = '#/cliente'; });
    await expect(page).toHaveURL(/#\/perfil$/);
    await expect(page.locator('.client-panel')).toHaveCount(0);

    await enterProfile(page, 'abogado');
    await page.evaluate(() => { window.location.hash = '#/espacio/admision'; });
    await expect(page).toHaveURL(/#\/perfil$/);
    await expect(page.locator('#naming-assistant')).toHaveCount(0);
  });
});
