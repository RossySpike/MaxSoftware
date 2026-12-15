'use strict';

const { test, expect } = require('@playwright/test');
const {
  gotoPortal, watchErrors, trackRequests, enterProfile, goStage
} = require('./helpers.cjs');

test.describe('Carga inicial, identidad y recursos locales', () => {
  test('la selección de perfil carga sin errores ni recursos remotos', async ({ page }) => {
    const errors = watchErrors(page);
    const requests = trackRequests(page);
    await gotoPortal(page);

    await expect(page.locator('html')).toHaveAttribute('lang', 'es-VE');
    await expect(page.locator('meta[name="viewport"]')).toHaveAttribute('content', /width=device-width/);
    await expect(page.locator('h1')).toHaveText('¿Cómo vas a usar la suite?');
    await expect(page.locator('.brand-name')).toHaveText('Suite Integrada Max Software — Espacio del Paralegal');
    await expect(page.locator('.demo-notice')).toHaveText('Vista demostrativa · El portal no almacena datos de expedientes');
    await expect(page.locator('.demo-notice')).toBeVisible();
    await expect(page.locator('.motto')).toHaveText('La IA propone; el paralegal verifica; el abogado firma.');
    await expect(page.locator('.motto')).toBeVisible();

    const logo = page.locator('.brand-logo');
    await expect(logo).toHaveAttribute('src', './assets/logo.svg');
    await expect(logo).toHaveAttribute('alt', '');
    const logoMetrics = await logo.evaluate((img) => ({
      complete: img.complete,
      naturalWidth: img.naturalWidth,
      naturalHeight: img.naturalHeight,
      src: img.src
    }));
    expect(logoMetrics.complete).toBe(true);
    expect(logoMetrics.naturalWidth).toBeGreaterThan(0);
    expect(logoMetrics.src.startsWith('file://')).toBe(true);
    expect(logoMetrics.src).toContain('/portal/assets/logo.svg');

    const cssApplied = await page.evaluate(() => ({
      bodyBg: getComputedStyle(document.body).backgroundColor,
      bodyColor: getComputedStyle(document.body).color,
      sheets: document.styleSheets.length
    }));
    expect(cssApplied.bodyBg).toBe('rgb(250, 248, 245)');
    expect(cssApplied.bodyColor).toBe('rgb(62, 39, 35)');
    expect(cssApplied.sheets).toBe(1);

    await expect(page.locator('#print-sheet')).toBeHidden();

    // Firefox no emite eventos request para file://; si los emite, todos deben ser locales.
    requests.forEach((url) => {
      expect(url.startsWith('file://'), 'solicitud no local: ' + url).toBe(true);
    });
    expect(errors.consoleErrors).toEqual([]);
    expect(errors.pageErrors).toEqual([]);
  });

  test('sin scripts de módulo, recursos remotos, etiquetas de incrustación ni precarga', async ({ page }) => {
    await gotoPortal(page);
    const audit = await page.evaluate(() => {
      const moduleScripts = Array.from(document.querySelectorAll('script'))
        .filter((script) => script.type === 'module' || script.src.startsWith('http'));
      const remote = Array.from(document.querySelectorAll('[src], [href]'))
        .map((el) => el.getAttribute('src') || el.getAttribute('href'))
        .filter((value) => /^(https?:)?\/\//i.test(value || ''));
      const forbidden = Array.from(document.querySelectorAll(
        'iframe, object, embed, link[rel="preconnect"], link[rel="prefetch"], link[rel="dns-prefetch"], link[rel="preload"], form[action]'
      ));
      return {
        moduleScripts: moduleScripts.length,
        remote,
        forbidden: forbidden.map((el) => el.tagName),
        scripts: Array.from(document.scripts).map((s) => s.getAttribute('src')),
        links: Array.from(document.querySelectorAll('link')).map((l) => ({
          rel: l.getAttribute('rel'),
          href: l.getAttribute('href')
        }))
      };
    });
    expect(audit.moduleScripts).toBe(0);
    expect(audit.remote).toEqual([]);
    expect(audit.forbidden).toEqual([]);
    expect(audit.scripts).toEqual(['./config.js', './content.js', './core.js', './app.js']);
    expect(audit.links).toEqual([{ rel: 'stylesheet', href: './styles.css' }]);
  });

  test('cabecera, aviso demostrativo y lema permanecen en las seis vistas', async ({ page }) => {
    await gotoPortal(page);
    const views = [
      async () => { await page.waitForSelector('#contenido h1'); },
      async () => { await enterProfile(page, 'cliente'); },
      async () => { await page.locator('#change-profile-btn').click(); await enterProfile(page, 'asistente'); },
      async () => { await goStage(page, 'analisis'); },
      async () => { await goStage(page, 'entrega'); },
      async () => { await page.locator('#change-profile-btn').click(); await enterProfile(page, 'abogado'); }
    ];
    for (const open of views) {
      await open();
      await expect(page.locator('.app-header')).toBeVisible();
      await expect(page.locator('.brand-name')).toHaveText('Suite Integrada Max Software — Espacio del Paralegal');
      await expect(page.locator('.demo-notice')).toBeVisible();
      await expect(page.locator('.app-footer')).toBeVisible();
      await expect(page.locator('.motto')).toContainText('La IA propone; el paralegal verifica; el abogado firma.');
      await expect(page.locator('main#contenido h1')).toHaveCount(1);
    }

    await page.setViewportSize({ width: 320, height: 640 });
    await expect(page.locator('.demo-notice')).toBeVisible();
    await expect(page.locator('.motto')).toBeVisible();
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    expect(overflow).toBeLessThanOrEqual(1);
  });
});
