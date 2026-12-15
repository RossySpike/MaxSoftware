'use strict';

const fs = require('node:fs');
const http = require('node:http');
const path = require('node:path');
const { test, expect } = require('@playwright/test');
const Content = require('../../portal/content.js');
const {
  PORTAL_DIR, VALID_CONFIG, configure, installClipboardMock, gotoPortal,
  watchErrors, enterProfile, enterAssistente, goStage, fillNaming,
  trackRequests, changeProfile
} = require('./helpers.cjs');

const PREFIX = '/max-software/portal/';
const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.svg': 'image/svg+xml'
};

function startStaticServer() {
  return new Promise((resolve) => {
    const server = http.createServer((req, res) => {
      const requestUrl = new URL(req.url, 'http://127.0.0.1');
      let pathname;
      try {
        pathname = decodeURIComponent(requestUrl.pathname);
      } catch (error) {
        res.writeHead(400);
        res.end('Solicitud inválida');
        return;
      }
      if (!pathname.startsWith(PREFIX)) {
        res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
        res.end('No encontrado');
        return;
      }
      let relative = pathname.slice(PREFIX.length);
      let variant = null;
      const variantMatch = relative.match(/^(sin-config|config-null|config-404)\/(.*)$/);
      if (variantMatch) {
        variant = variantMatch[1];
        relative = variantMatch[2];
      }
      if (relative === '' || relative === 'index.html') relative = 'index.html';

      if (variant === 'config-404' && relative === 'config.js') {
        res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
        res.end('No encontrado');
        return;
      }
      const filePath = path.resolve(PORTAL_DIR, relative);
      if (!filePath.startsWith(PORTAL_DIR + path.sep)) {
        res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
        res.end('No encontrado');
        return;
      }
      if (!fs.existsSync(filePath) || !fs.statSync(filePath).isFile()) {
        res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
        res.end('No encontrado');
        return;
      }
      const extension = path.extname(relative);
      const type = MIME[extension] || 'application/octet-stream';
      let body = fs.readFileSync(filePath);
      if (relative === 'index.html' && variant === 'sin-config') {
        body = Buffer.from(body.toString('utf8').replace(/^.*<script src="\.\/config\.js"><\/script>\r?\n/m, ''), 'utf8');
      }
      if (relative === 'index.html' && variant === 'config-null') {
        body = Buffer.from(
          body.toString('utf8').replace(/<script src="\.\/config\.js"><\/script>/, '<script>window.MAX_HUB_CONFIG = null;</script>'),
          'utf8'
        );
      }
      res.writeHead(200, { 'Content-Type': type, 'Cache-Control': 'no-store' });
      res.end(body);
    });
    server.listen(0, '127.0.0.1', () => {
      const address = server.address();
      resolve({ server, port: address.port });
    });
  });
}

test.describe('Portabilidad estática y operación sin conexión', () => {
  test('apertura mediante file://: activos locales, navegación y recarga de hash', async ({ page }) => {
    const errors = watchErrors(page);
    await gotoPortal(page);
    const context = await page.evaluate(() => ({
      hasCore: typeof window.MaxHubCore === 'object',
      hasContent: typeof window.MAX_HUB_CONTENT === 'object',
      hasConfig: typeof window.MAX_HUB_CONFIG === 'object',
      configKeys: Object.keys(window.MAX_HUB_CONFIG || {}),
      route: window.location.hash
    }));
    expect(context.hasCore).toBe(true);
    expect(context.hasContent).toBe(true);
    expect(context.hasConfig).toBe(true);
    expect(context.configKeys).toEqual(['formulario', 'carpeta', 'indice', 'kanban', 'calendario', 'borradores', 'prudencia']);
    expect(context.route).toBe('#/perfil');

    await enterAssistente(page, 'analisis');
    await expect(page.locator('#stage-heading')).toHaveText('Análisis Jurídico IA');
    await page.reload();
    await expect(page).toHaveURL(/#\/perfil$/);
    await expect(page.locator('#contenido h1')).toHaveText('¿Cómo vas a usar la suite?');
    expect(errors.consoleErrors).toEqual([]);
    expect(errors.pageErrors).toEqual([]);
  });

  test('publicación en subruta estática: activos, navegación por hash y recarga sin 404', async ({ page }) => {
    const { server, port } = await startStaticServer();
    const errors = watchErrors(page);
    const responses = [];
    page.on('response', (response) => responses.push({ url: response.url(), status: response.status() }));
    try {
      const base = `http://127.0.0.1:${port}${PREFIX}`;
      await page.goto(base + 'index.html');
      await page.waitForSelector('#app main#contenido');
      await expect(page.locator('#contenido h1')).toHaveText('¿Cómo vas a usar la suite?');
      await expect(page.locator('.brand-logo')).toHaveJSProperty('complete', true);
      const assets = await page.evaluate(() => ({
        cssRules: Array.from(document.styleSheets).reduce((total, sheet) => total + (sheet.cssRules ? sheet.cssRules.length : 0), 0),
        logoWidth: document.querySelector('.brand-logo').naturalWidth,
        bg: getComputedStyle(document.body).backgroundColor
      }));
      expect(assets.cssRules).toBeGreaterThan(100);
      expect(assets.logoWidth).toBeGreaterThan(0);
      expect(assets.bg).toBe('rgb(250, 248, 245)');

      await enterProfile(page, 'asistente');
      await goStage(page, 'analisis');
      await expect(page).toHaveURL(base + 'index.html#/espacio/analisis');
      await goStage(page, 'entrega');
      await page.reload();
      await expect(page).toHaveURL(/#\/perfil$/);
      await expect(page.locator('#contenido h1')).toBeVisible();
      await enterProfile(page, 'asistente');
      await expect(page.locator('#stage-heading')).toHaveText('Admisión y Expediente');

      expect(responses.length).toBeGreaterThan(0);
      responses.forEach((entry) => {
        expect(entry.url.startsWith(base), 'activo fuera de la subruta: ' + entry.url).toBe(true);
        expect(entry.status, 'respuesta no válida para ' + entry.url).toBeLessThan(400);
      });
      expect(errors.pageErrors).toEqual([]);
    } finally {
      await new Promise((resolve) => server.close(resolve));
    }
  });

  test('sin config.js o con objeto de configuración ausente no lanza errores y deshabilita enlaces', async ({ page }) => {
    const { server, port } = await startStaticServer();
    try {
      const base = `http://127.0.0.1:${port}${PREFIX}`;
      for (const variant of ['sin-config', 'config-null', 'config-404']) {
        const errors = watchErrors(page);
        await page.goto(`${base}${variant}/index.html`);
        await page.waitForSelector('#app main#contenido');
        await expect(page.locator('#contenido h1')).toHaveText('¿Cómo vas a usar la suite?');
        await expect(page.locator('.profile-card')).toHaveCount(3);
        await enterProfile(page, 'asistente');
        await expect(page.locator('button[data-config-key="formulario"][aria-disabled="true"]')).toHaveCount(1);
        await fillNaming(page);
        await expect(page.locator('#out-code')).toHaveText('EXP-2026-001');
        await goStage(page, 'analisis');
        await expect(page.locator('button[data-config-key="prudencia"][aria-disabled="true"]')).toHaveCount(4);
        await page.locator('[data-copy-prompt="p1"]').click();
        await goStage(page, 'entrega');
        await page.locator('#chk-citations').check();
        await page.locator('#chk-format').check();
        await page.locator('#chk-index').check();
        await page.locator('#mark-ready-btn').click();
        await expect(page.locator('#ready-status')).toHaveText('Estado: Listo para abogado');
        expect(errors.pageErrors, 'errores no controlados en variante ' + variant).toEqual([]);
        if (variant !== 'config-404') {
          expect(errors.consoleErrors).toEqual([]);
        }
      }
    } finally {
      await new Promise((resolve) => server.close(resolve));
    }
  });

  test('operación sin conexión: todas las funciones locales y enlace externo sin afectar el portal', async ({ page, context }) => {
    await configure(page, VALID_CONFIG);
    await installClipboardMock(page, { fail: true, execResult: true });
    await context.setOffline(true);
    const errors = watchErrors(page);
    const popups = [];
    page.on('popup', (popup) => popups.push(popup));
    await gotoPortal(page);
    await expect(page.locator('#contenido h1')).toHaveText('¿Cómo vas a usar la suite?');

    await enterProfile(page, 'asistente');
    await expect(page.locator('.map-process')).toHaveCount(7);
    await fillNaming(page);
    await expect(page.locator('#case-code')).toHaveText('EXP-2026-001');
    await page.locator('#copy-code').click();
    await expect(page.locator('#copy-feedback-code')).toHaveText('Copiado.');

    await goStage(page, 'analisis');
    await page.locator('#progress-P2').check();
    await expect(page.locator('#card-P2 .status-pill')).toContainText('Hecho');
    const copyP2 = page.locator('[data-copy-prompt="p2"]');
    await copyP2.click();
    await expect(page.locator('[data-prompt-feedback="p2"]')).toHaveText('Prompt copiado.');
    const copyState = await page.evaluate(() => window.__copyState);
    expect(copyState.execCalls[copyState.execCalls.length - 1].value).toBe(
      Content.PROMPTS.find((prompt) => prompt.id === 'p2').text
    );

    await goStage(page, 'entrega');
    await page.locator('#chk-citations').check();
    await page.locator('#chk-format').check();
    await page.locator('#chk-index').check();
    await page.locator('#mark-ready-btn').click();
    await expect(page.locator('#ready-status')).toHaveText('Estado: Listo para abogado');
    await page.evaluate(() => { window.__printed = 0; window.print = () => { window.__printed += 1; }; });
    await page.locator('#print-checklist-btn').click();
    expect(await page.evaluate(() => window.__printed)).toBe(1);
    await expect(page.locator('#print-sheet')).toContainText('Estado: Listo para abogado');

    // Abrir un destino externo sin red no altera el estado del portal.
    await goStage(page, 'analisis');
    const link = page.locator('#card-P2 a[data-config-key="prudencia"]');
    await expect(link).toHaveAttribute('href', VALID_CONFIG.prudencia);
    await link.click({ noWaitAfter: true }).catch(() => {});
    await page.waitForTimeout(300);
    await expect(page).toHaveURL(/#\/espacio\/analisis$/);
    await expect(page.locator('#card-P2 .status-pill')).toContainText('Hecho');
    await expect(page.locator('#case-code')).toHaveText('EXP-2026-001');
    // El portal sigue operativo tras el fallo de carga externo.
    await page.locator('#progress-P2').uncheck();
    await expect(page.locator('#card-P2 .status-pill')).toContainText('Pendiente');
    expect(errors.pageErrors).toEqual([]);
    for (const popup of popups) {
      await popup.close().catch(() => {});
    }
  });

  test('vista del Cliente en viewport móvil: legible, operable y sin desplazamiento horizontal', async ({ page, context }) => {
    await configure(page, VALID_CONFIG);
    await context.route('https://tools.example.test/**', (route) => route.fulfill({
      status: 200,
      contentType: 'text/html',
      body: '<!doctype html><html><body><h1>Formulario móvil</h1></body></html>'
    }));
    await page.setViewportSize({ width: 360, height: 740 });
    await gotoPortal(page);
    await expect(page.locator('.demo-notice')).toBeVisible();
    await expect(page.locator('.motto')).toBeVisible();
    await enterProfile(page, 'cliente');
    await expect(page.locator('#contenido h1')).toHaveText('Solicitud de consulta legal');
    await expect(page.locator('.client-lead')).toBeVisible();
    await expect(page.locator('.client-note')).toBeVisible();
    const metrics = await page.evaluate(() => {
      const button = document.querySelector('a[data-config-key="formulario"]');
      const rect = button.getBoundingClientRect();
      const style = getComputedStyle(button);
      return {
        overflow: document.documentElement.scrollWidth - window.innerWidth,
        buttonWidth: rect.width,
        buttonHeight: rect.height,
        fontSize: parseFloat(style.fontSize),
        bodyFontSize: parseFloat(getComputedStyle(document.body).fontSize),
        clientLeadFontSize: parseFloat(getComputedStyle(document.querySelector('.client-lead')).fontSize)
      };
    });
    expect(metrics.overflow).toBeLessThanOrEqual(1);
    expect(metrics.buttonWidth).toBeGreaterThanOrEqual(44);
    expect(metrics.buttonHeight).toBeGreaterThanOrEqual(44);
    expect(metrics.bodyFontSize).toBeGreaterThanOrEqual(16);
    expect(metrics.clientLeadFontSize).toBeGreaterThanOrEqual(16);

    const popupPromise = context.waitForEvent('page');
    await page.locator('a[data-config-key="formulario"]').click();
    const popup = await popupPromise;
    await popup.waitForLoadState('domcontentloaded');
    await expect(popup).toHaveURL(VALID_CONFIG.formulario);
    await popup.close();
    await expect(page).toHaveURL(/#\/cliente$/);
  });
});
