'use strict';

const { test, expect } = require('@playwright/test');
const {
  gotoPortal, configure, watchErrors, enterProfile, goStage,
  fillNaming, changeProfile, trackRequests, VALID_CONFIG
} = require('./helpers.cjs');

const ALL_KEYS = ['formulario', 'carpeta', 'indice', 'kanban', 'calendario', 'borradores', 'prudencia'];

async function openView(page, view) {
  if (await page.locator('#change-profile-btn').count()) {
    await changeProfile(page);
  }
  if (view === 'cliente') {
    await enterProfile(page, 'cliente');
  } else if (view === 'supervision') {
    await enterProfile(page, 'abogado');
  } else {
    await enterProfile(page, 'asistente');
    const current = await page.evaluate(() => window.location.hash);
    if (current !== '#/espacio/' + view) {
      await goStage(page, view);
    }
  }
}

test.describe('Enlaces a herramientas y configuración', () => {
  test('sin configuración todas las acciones quedan pendientes con motivo accesible y sin navegar', async ({ page }) => {
    const errors = watchErrors(page);
    const popups = [];
    page.on('popup', (popup) => popups.push(popup));
    await gotoPortal(page);

    const expectedKeys = {
      cliente: ['formulario'],
      admision: ['formulario', 'carpeta', 'indice'],
      analisis: ['prudencia', 'prudencia', 'prudencia', 'prudencia'],
      entrega: ['kanban', 'calendario', 'borradores', 'prudencia'],
      supervision: ['kanban', 'calendario', 'borradores']
    };

    for (const [view, keys] of Object.entries(expectedKeys)) {
      await openView(page, view);
      const actions = page.locator('[data-config-key]');
      await expect(actions).toHaveCount(keys.length);
      expect(await actions.evaluateAll((els) => els.map((el) => el.getAttribute('data-config-key')))).toEqual(keys);
      const count = await actions.count();
      for (let i = 0; i < count; i += 1) {
        const action = actions.nth(i);
        await expect(action).toHaveJSProperty('tagName', 'BUTTON');
        await expect(action).toHaveAttribute('type', 'button');
        await expect(action).toHaveAttribute('aria-disabled', 'true');
        await expect(action).toContainText('Pendiente de configuración');
        const reasonId = await action.getAttribute('aria-describedby');
        expect(reasonId).toBeTruthy();
        await expect(page.locator('#' + reasonId)).toContainText('Pendiente de configuración');
        await action.focus();
        await page.keyboard.press('Enter');
        await expect(page.locator('#anuncios')).toContainText('Pendiente de configuración');
        await page.keyboard.press('Space');
        await action.click({ force: true });
      }
    }
    expect(popups).toEqual([]);
    await expect(page).toHaveURL(/#\/supervision$/);
    expect(errors.pageErrors).toEqual([]);
  });

  test('las siete claves configuradas producen enlaces HTTPS seguros con destino exacto', async ({ page }) => {
    await configure(page, VALID_CONFIG);
    await gotoPortal(page);

    const views = ['cliente', 'admision', 'analisis', 'entrega', 'supervision'];
    const expectedKeys = {
      cliente: ['formulario'],
      admision: ['formulario', 'carpeta', 'indice'],
      analisis: ['prudencia', 'prudencia', 'prudencia', 'prudencia'],
      entrega: ['kanban', 'calendario', 'borradores', 'prudencia'],
      supervision: ['kanban', 'calendario', 'borradores']
    };
    const seen = new Set();
    for (const view of views) {
      await openView(page, view);
      await expect(page.locator('button[data-config-key]')).toHaveCount(0);
      const links = page.locator('a[data-config-key]');
      await expect(links).toHaveCount(expectedKeys[view].length);
      const count = await links.count();
      for (let i = 0; i < count; i += 1) {
        const link = links.nth(i);
        const key = await link.getAttribute('data-config-key');
        seen.add(key);
        await expect(link).toHaveAttribute('href', VALID_CONFIG[key]);
        await expect(link).toHaveAttribute('target', '_blank');
        await expect(link).toHaveAttribute('rel', 'noopener noreferrer');
        const tool = key === 'prudencia' ? 'Prudencia.ai' : 'CryptPad';
        await expect(link).toHaveAccessibleName(new RegExp('se abre en una pestaña nueva en ' + tool.replace('.', '\\.')));
      }
    }
    expect([...seen].sort()).toEqual([...ALL_KEYS].sort());
  });

  test('reemplazar una clave cambia el destino sin modificar la aplicación', async ({ page }) => {
    const alternate = Object.assign({}, VALID_CONFIG, {
      formulario: 'https://otro.example.test/nuevo-formulario',
      kanban: 'https://otro.example.test/kanban-2027'
    });
    await configure(page, alternate);
    await gotoPortal(page);
    await enterProfile(page, 'cliente');
    await expect(page.locator('a[data-config-key="formulario"]')).toHaveAttribute('href', alternate.formulario);
    await changeProfile(page);
    await enterProfile(page, 'abogado');
    await expect(page.locator('a[data-config-key="kanban"]')).toHaveAttribute('href', alternate.kanban);
  });

  test('claves inválidas o inseguras se tratan por separado y no afectan a las demás', async ({ page }) => {
    const invalidValues = [
      'http://inseguro.example.test/x',
      'javascript:alert(1)',
      'data:text/html,hola',
      '/ruta-relativa',
      'texto sin formato',
      'https://usuario:clave@example.test/x',
      '   ',
      'https://example.test/' + 'a'.repeat(2040)
    ];
    await configure(page, {
      formulario: invalidValues[0],
      carpeta: VALID_CONFIG.carpeta,
      indice: invalidValues[1],
      kanban: VALID_CONFIG.kanban,
      calendario: invalidValues[2],
      borradores: VALID_CONFIG.borradores,
      prudencia: invalidValues[5]
    });
    await gotoPortal(page);

    await enterProfile(page, 'cliente');
    await expect(page.locator('button[data-config-key="formulario"][aria-disabled="true"]')).toHaveCount(1);

    await changeProfile(page);
    await enterProfile(page, 'asistente');
    await expect(page.locator('a[data-config-key="carpeta"]')).toHaveAttribute('href', VALID_CONFIG.carpeta);
    await expect(page.locator('button[data-config-key="indice"][aria-disabled="true"]')).toHaveCount(1);

    // Con Prudencia.ai inválida, copiar prompts y la nomenclatura siguen operativos.
    await fillNaming(page);
    await expect(page.locator('#out-code')).toHaveText('EXP-2026-001');
    await goStage(page, 'analisis');
    await expect(page.locator('button[data-config-key="prudencia"][aria-disabled="true"]')).toHaveCount(4);
    await expect(page.locator('[data-copy-prompt="p1"]')).toBeEnabled();

    await goStage(page, 'entrega');
    await expect(page.locator('a[data-config-key="kanban"]')).toHaveAttribute('href', VALID_CONFIG.kanban);
    await expect(page.locator('button[data-config-key="calendario"][aria-disabled="true"]')).toHaveCount(1);
    await expect(page.locator('a[data-config-key="borradores"]')).toHaveAttribute('href', VALID_CONFIG.borradores);
    await expect(page.locator('button[data-config-key="prudencia"][aria-disabled="true"]')).toHaveCount(1);

    await changeProfile(page);
    await enterProfile(page, 'abogado');
    await expect(page.locator('.supervision-card').nth(0).locator('a')).toHaveCount(1);
    await expect(page.locator('.supervision-card').nth(1).locator('button[aria-disabled="true"]')).toHaveCount(1);
    await expect(page.locator('.supervision-card').nth(2).locator('a')).toHaveCount(1);

    // Los valores inválidos restantes se comportan igual en sus vistas.
    await configure(page, { carpeta: invalidValues[3] });
    await page.reload();
    await enterProfile(page, 'asistente');
    await expect(page.locator('button[data-config-key="carpeta"][aria-disabled="true"]')).toHaveCount(1);
    const reason = await page.locator('button[data-config-key="carpeta"]').getAttribute('aria-describedby');
    await expect(page.locator('#' + reason)).toContainText('Pendiente de configuración');
  });

  test('pestaña nueva aislada: sin opener, sin Referer y portal intacto', async ({ page, context }) => {
    await configure(page, VALID_CONFIG);
    const destinationHeaders = [];
    await context.route('https://tools.example.test/**', (route) => {
      destinationHeaders.push({
        url: route.request().url(),
        headers: route.request().headers()
      });
      return route.fulfill({
        status: 200,
        contentType: 'text/html',
        body: '<!doctype html><html><body><h1>Herramienta de prueba</h1></body></html>'
      });
    });
    await gotoPortal(page);
    await enterProfile(page, 'asistente');
    await fillNaming(page);
    await goStage(page, 'analisis');
    await page.locator('#progress-P2').check();
    await expect(page.locator('#card-P2 .status-pill')).toContainText('Hecho');

    const link = page.locator('#card-P2 a[data-config-key="prudencia"]');
    const popupPromise = context.waitForEvent('page');
    await link.click();
    const popup = await popupPromise;
    await popup.waitForLoadState('domcontentloaded');
    await expect(popup).toHaveURL(VALID_CONFIG.prudencia);

    expect(await popup.evaluate(() => window.opener)).toBeNull();
    expect(destinationHeaders.length).toBeGreaterThan(0);
    for (const item of destinationHeaders) {
      expect(item.url).toBe(VALID_CONFIG.prudencia);
      const referer = item.headers.referer;
      expect(referer === undefined || !referer.includes('/portal/')).toBe(true);
    }
    await popup.close();

    // El portal conserva etapa, progreso y datos locales.
    await expect(page).toHaveURL(/#\/espacio\/analisis$/);
    expect(await page.locator('#progress-P2').isChecked()).toBe(true);
    await expect(page.locator('#case-code')).toHaveText('EXP-2026-001');
  });

  test('los destinos no se alteran con datos locales ni con valores escritos por el usuario', async ({ page }) => {
    await configure(page, VALID_CONFIG);
    await gotoPortal(page);
    await enterProfile(page, 'asistente');
    await fillNaming(page, { surname: 'Gómez https://malicioso.example.test/x' });
    await goStage(page, 'analisis');
    await page.locator('#progress-P1').check();
    await page.locator('#progress-P2').check();
    await goStage(page, 'entrega');
    await page.locator('#chk-citations').check();
    await page.locator('#chk-format').check();
    await page.locator('#chk-index').check();
    await page.locator('#mark-ready-btn').click();

    const hrefs = await page.evaluate(() => Array.from(document.querySelectorAll('a[data-config-key][href]'))
      .map((a) => ({ href: a.getAttribute('href'), text: a.textContent })));
    hrefs.forEach((item) => {
      expect(Object.values(VALID_CONFIG)).toContain(item.href);
      expect(item.href).not.toContain('EXP-2026-001');
      expect(item.href).not.toContain('GOMEZ');
      expect(item.href).not.toContain('malicioso');
      expect(item.href).not.toContain('BorradorEscrito');
      expect(item.text).not.toContain('GÓMEZ');
    });
    expect(await page.locator('a[href*="malicioso"]').count()).toBe(0);

    // Recorrer todas las vistas: ningún enlace usa estado ni valores del usuario.
    await goStage(page, 'analisis');
    const analysisHrefs = await page.locator('a[data-config-key="prudencia"]').evaluateAll(
      (els) => els.map((el) => el.getAttribute('href'))
    );
    analysisHrefs.forEach((href) => expect(href).toBe(VALID_CONFIG.prudencia));
  });

  test('sin incrustación, sin precarga y sin tráfico externo antes de activar una acción', async ({ page }) => {
    const errors = watchErrors(page);
    const requests = trackRequests(page);
    await configure(page, VALID_CONFIG);
    await gotoPortal(page);

    for (const view of ['cliente', 'admision', 'analisis', 'entrega', 'supervision']) {
      await openView(page, view);
      const audit = await page.evaluate(() => ({
        forbidden: document.querySelectorAll(
          'iframe, object, embed, link[rel="preconnect"], link[rel="prefetch"], link[rel="dns-prefetch"], form[action]'
        ).length
      }));
      expect(audit.forbidden).toBe(0);
    }
    await page.waitForTimeout(200);
    // Firefox no emite eventos request para file://; cualquier solicitud observada debe ser local.
    requests.forEach((url) => {
      expect(url.startsWith('file://'), 'tráfico no local antes de activar: ' + url).toBe(true);
    });
    expect(errors.pageErrors).toEqual([]);
  });
});
