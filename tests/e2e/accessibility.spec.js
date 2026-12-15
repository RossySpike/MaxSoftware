'use strict';

const { test, expect } = require('@playwright/test');
const AxeBuilder = require('@axe-core/playwright').default;
const {
  gotoPortal, configure, watchErrors, enterProfile, enterAssistente,
  goStage, installClipboardMock, changeProfile, VALID_CONFIG
} = require('./helpers.cjs');

async function tabUntil(page, selector, maxPresses = 160, key = 'Tab') {
  for (let i = 0; i < maxPresses; i += 1) {
    const matched = await page.evaluate((sel) => {
      const active = document.activeElement;
      return !!(active && typeof active.matches === 'function' && active.matches(sel));
    }, selector);
    if (matched) return;
    await page.keyboard.press(key);
  }
  throw new Error('No se alcanzó con ' + key + ' el selector: ' + selector);
}

async function currentView(page, view) {
  if (view === 'perfil') {
    await page.evaluate(() => { window.location.hash = '#/perfil'; });
  } else if (view === 'cliente') {
    await enterProfile(page, 'cliente');
  } else if (view === 'supervision') {
    await enterProfile(page, 'abogado');
  } else {
    await enterProfile(page, 'asistente');
    const current = await page.evaluate(() => window.location.hash);
    if (current !== '#/espacio/' + view) await goStage(page, view);
  }
  await page.waitForSelector('#contenido h1');
}

async function visitAllViews(page, callback) {
  await gotoPortal(page);
  await callback('perfil');
  await enterProfile(page, 'cliente');
  await callback('cliente');
  await changeProfile(page);
  await enterProfile(page, 'asistente');
  await callback('admision');
  await goStage(page, 'analisis');
  await callback('analisis');
  await goStage(page, 'entrega');
  await callback('entrega');
  await changeProfile(page);
  await enterProfile(page, 'abogado');
  await callback('supervision');
}

test.describe('Accesibilidad WCAG 2.2 AA, teclado y adaptación', () => {
  test('axe-core sin violaciones graves ni críticas en las seis vistas', async ({ page }) => {
    await configure(page, VALID_CONFIG);
    await visitAllViews(page, async (view) => {
      const results = await new AxeBuilder({ page })
        .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
        .analyze();
      const blocking = results.violations.filter(
        (violation) => violation.impact === 'serious' || violation.impact === 'critical'
      );
      const summary = blocking.map((violation) => ({
        id: violation.id,
        impact: violation.impact,
        nodes: violation.nodes.map((node) => node.target.join(' '))
      }));
      expect(summary, 'violaciones axe en ' + view).toEqual([]);
    });
  });

  test('estructura semántica, único h1, jerarquía sin saltos y skip link primero', async ({ page }) => {
    await gotoPortal(page);
    const views = [];
    const record = async (name) => {
      const info = await page.evaluate(() => {
        const headings = Array.from(document.querySelectorAll('h1,h2,h3,h4,h5,h6')).map((h) => ({
          level: Number(h.tagName.slice(1)),
          text: h.textContent.trim()
        }));
        const focusables = Array.from(document.querySelectorAll(
          'a[href], button, input, select, textarea, summary, [tabindex]'
        )).filter((el) => {
          if (el.disabled) return false;
          const rect = el.getBoundingClientRect();
          const style = getComputedStyle(el);
          return rect.width > 0 && rect.height > 0 && style.visibility !== 'hidden' && style.display !== 'none';
        });
        return {
          lang: document.documentElement.lang,
          titles: document.querySelectorAll('h1').length,
          h1: document.querySelector('h1') ? document.querySelector('h1').textContent.trim() : null,
          title: document.title,
          header: document.querySelectorAll('header').length,
          footer: document.querySelectorAll('footer').length,
          main: document.querySelectorAll('main#contenido[tabindex="-1"]').length,
          navs: Array.from(document.querySelectorAll('nav')).map((nav) => nav.getAttribute('aria-label')),
          headings,
          firstFocusable: focusables[0] ? focusables[0].className : null
        };
      });
      expect(info.lang).toBe('es-VE');
      expect(info.titles).toBe(1);
      expect(info.title).toContain('Suite Integrada Max Software');
      expect(info.title.length).toBeGreaterThan(15);
      expect(info.header).toBe(1);
      expect(info.footer).toBe(1);
      expect(info.main).toBe(1);
      expect(info.navs.length).toBeGreaterThan(0);
      expect(info.navs.every((label) => typeof label === 'string' && label.length > 0)).toBe(true);
      expect(info.firstFocusable).toContain('skip-link');
      expect(info.headings[0].level).toBe(1);
      for (let i = 1; i < info.headings.length; i += 1) {
        expect(
          info.headings[i].level <= info.headings[i - 1].level + 1,
          name + ': salto de encabezado ' + JSON.stringify(info.headings)
        ).toBe(true);
      }
      views.push({ name, title: info.title, h1: info.h1 });
    };

    await record('perfil');
    await enterProfile(page, 'cliente');
    await record('cliente');
    await changeProfile(page);
    await enterProfile(page, 'asistente');
    await record('admision');
    await goStage(page, 'analisis');
    await record('analisis');
    await goStage(page, 'entrega');
    await record('entrega');
    await changeProfile(page);
    await enterProfile(page, 'abogado');
    await record('supervision');

    expect(new Set(views.map((item) => item.title)).size).toBe(6);
    // Las tres etapas comparten el h1 «Espacio de trabajo»; cada vista tiene exactamente uno.
    expect(new Set(views.map((item) => item.h1)).size).toBe(4);
  });

  test('Tab enfoca «Saltar al contenido» como primer control y Enter mueve el foco a main', async ({ page }) => {
    // Primera carga: el primer Tab va al enlace y Enter enfoca la región principal.
    await gotoPortal(page);
    await page.keyboard.press('Tab');
    const active = await page.evaluate(() => document.activeElement && document.activeElement.className);
    expect(active).toContain('skip-link');
    const link = page.locator('.skip-link');
    await expect(link).toBeVisible();
    const box = await link.boundingBox();
    expect(box.height).toBeGreaterThanOrEqual(44);
    await page.keyboard.press('Enter');
    expect(await page.evaluate(() => document.activeElement && document.activeElement.id)).toBe('contenido');
    expect(await page.evaluate(() => window.location.hash)).not.toContain('contenido');

    // El enlace existe, es primero en el DOM y funciona también en las demás vistas.
    for (const setup of [
      async () => { await gotoPortal(page); await enterProfile(page, 'cliente'); },
      async () => { await gotoPortal(page); await enterProfile(page, 'asistente'); await goStage(page, 'analisis'); },
      async () => { await gotoPortal(page); await enterProfile(page, 'abogado'); }
    ]) {
      await setup();
      const first = await page.evaluate(() => {
        const focusables = Array.from(document.querySelectorAll('a[href], button, input, select, textarea, summary, [tabindex]'))
          .filter((el) => {
            const rect = el.getBoundingClientRect();
            const style = getComputedStyle(el);
            return el.tabIndex >= 0 && rect.width > 0 && rect.height > 0 && style.display !== 'none' && style.visibility !== 'hidden';
          });
        return focusables[0] ? focusables[0].className : null;
      });
      expect(first).toContain('skip-link');
      await link.focus();
      await page.keyboard.press('Enter');
      expect(await page.evaluate(() => document.activeElement && document.activeElement.id)).toBe('contenido');
      expect(await page.evaluate(() => window.location.hash)).not.toContain('contenido');
    }
  });

  test('recorrido completo solo con teclado: perfil, etapas, mapa, nomenclatura, prompts, checklist, impresión y perfil', async ({ page }) => {
    const errors = watchErrors(page);
    await configure(page, VALID_CONFIG);
    await installClipboardMock(page);
    await gotoPortal(page);
    await page.evaluate(() => {
      window.__printCalls = 0;
      window.print = () => { window.__printCalls += 1; };
    });

    // Selección de perfil por teclado.
    await page.keyboard.press('Tab');
    await page.keyboard.press('Enter');
    expect(await page.evaluate(() => document.activeElement.id)).toBe('contenido');
    await tabUntil(page, '[data-profile="asistente"]');
    await page.keyboard.press('Enter');
    await expect(page).toHaveURL(/#\/espacio\/admision$/);
    await expect(page.locator('#contenido h1')).toBeFocused();

    // Mapa del proceso: salto a tarjeta destino con teclado.
    await tabUntil(page, '.map-process[data-map-process="P3"]');
    await page.keyboard.press('Enter');
    await expect(page).toHaveURL(/#\/espacio\/analisis$/);
    await expect(page.locator('#process-title-P3')).toBeFocused();

    // Volver a la etapa 1 con Shift+Tab y cambiar la etapa desde el indicador.
    await tabUntil(page, '[data-stage-link="admision"]', 160, 'Shift+Tab');
    await page.keyboard.press('Enter');
    await expect(page).toHaveURL(/#\/espacio\/admision$/);
    await expect(page.locator('#stage-heading')).toBeFocused();

    // Nomenclatura con teclado: correlativo, apellido y listas.
    await tabUntil(page, '#naming-correlative');
    await page.keyboard.type('1');
    await tabUntil(page, '#naming-surname');
    await page.keyboard.type('Gómez');
    await tabUntil(page, '#naming-process');
    await page.keyboard.press('ArrowDown');
    await page.keyboard.press('ArrowDown');
    await page.keyboard.press('ArrowDown');
    await page.keyboard.press('ArrowDown');
    await expect(page.locator('#naming-process')).toHaveValue('P4');
    await tabUntil(page, '#naming-doc-type');
    for (let i = 0; i < 6; i += 1) await page.keyboard.press('ArrowDown');
    await expect(page.locator('#naming-doc-type')).toHaveValue('BorradorEscrito');
    await tabUntil(page, '#naming-extension');
    await page.keyboard.press('ArrowDown');
    await expect(page.locator('#naming-extension')).toHaveValue('.docx');
    await expect(page.locator('#out-code')).toHaveText('EXP-2026-001');
    await expect(page.locator('#out-file')).toHaveText('EXP-2026-001_P4_BorradorEscrito_v1.docx');

    // Ir a la etapa 2 con el indicador usando Shift+Tab.
    await tabUntil(page, '[data-stage-link="analisis"]', 200, 'Shift+Tab');
    await page.keyboard.press('Enter');
    await expect(page).toHaveURL(/#\/espacio\/analisis$/);
    await expect(page.locator('#stage-heading')).toBeFocused();

    // Copiar prompt y marcar progreso conservan el foco.
    await tabUntil(page, '[data-copy-prompt="p3"]');
    await page.keyboard.press('Enter');
    await expect(page.locator('[data-prompt-feedback="p3"]')).toHaveText('Prompt copiado.');
    expect(await page.evaluate(() => document.activeElement.getAttribute('data-copy-prompt'))).toBe('p3');

    await tabUntil(page, '#progress-P3');
    await page.keyboard.press('Space');
    expect(await page.locator('#progress-P3').isChecked()).toBe(true);
    await expect(page.locator('#card-P3 .status-pill')).toContainText('Hecho');
    expect(await page.evaluate(() => document.activeElement.id)).toBe('progress-P3');

    // Cambio de etapa con teclado enfoca el encabezado.
    await tabUntil(page, '[data-stage-link="entrega"]', 200, 'Shift+Tab');
    await page.keyboard.press('Enter');
    await expect(page).toHaveURL(/#\/espacio\/entrega$/);
    await expect(page.locator('#stage-heading')).toBeFocused();

    // Checklist, marca y hoja imprimible con teclado.
    await tabUntil(page, '#chk-citations');
    await page.keyboard.press('Space');
    expect(await page.locator('#chk-citations').isChecked()).toBe(true);
    await tabUntil(page, '#chk-format');
    await page.keyboard.press('Space');
    await tabUntil(page, '#chk-index');
    await page.keyboard.press('Space');
    await tabUntil(page, '#mark-ready-btn');
    await page.keyboard.press('Enter');
    await expect(page.locator('#ready-status')).toHaveText('Estado: Listo para abogado');
    await expect(page.locator('#mark-ready-btn')).toBeFocused();

    await tabUntil(page, '#print-checklist-btn');
    await page.keyboard.press('Enter');
    expect(await page.evaluate(() => window.__printCalls)).toBe(1);
    await expect(page.locator('#print-checklist-btn')).toBeFocused();

    // Cambio de perfil con teclado y entrada a supervisión.
    await tabUntil(page, '#change-profile-btn', 200, 'Shift+Tab');
    await page.keyboard.press('Enter');
    await expect(page).toHaveURL(/#\/perfil$/);
    await expect(page.locator('#contenido h1')).toBeFocused();
    await tabUntil(page, '[data-profile="abogado"]');
    await page.keyboard.press('Enter');
    await expect(page).toHaveURL(/#\/supervision$/);
    await expect(page.locator('#contenido h1')).toBeFocused();
    await tabUntil(page, 'a[data-config-key="kanban"]');
    expect(await page.evaluate(() => document.activeElement.getAttribute('data-config-key'))).toBe('kanban');

    expect(errors.pageErrors).toEqual([]);
  });

  test('foco visible de al menos 3 px y contraste alto en todos los tipos de control', async ({ page }) => {
    await configure(page, VALID_CONFIG);
    await gotoPortal(page);
    const counters = [];
    const checkFocusStyle = async (selector, label) => {
      const locator = page.locator(selector).first();
      await locator.focus();
      const style = await locator.evaluate((el) => {
        const computed = getComputedStyle(el);
        return {
          outlineStyle: computed.outlineStyle,
          outlineWidth: parseFloat(computed.outlineWidth),
          outlineColor: computed.outlineColor,
          focused: document.activeElement === el
        };
      });
      expect(style.focused, label + ' no recibió foco').toBe(true);
      expect(style.outlineStyle, label + ' sin estilo de foco').toBe('solid');
      expect(style.outlineWidth, label + ' con foco menor a 3px').toBeGreaterThanOrEqual(3);
      expect(style.outlineColor, label + ' con color de foco inesperado').toBe('rgb(62, 39, 35)');
      counters.push(label);
    };

    await checkFocusStyle('.skip-link', 'skip link');
    await checkFocusStyle('[data-profile="cliente"]', 'botón de perfil');
    await enterProfile(page, 'asistente');
    await checkFocusStyle('#change-profile-btn', 'cambiar de perfil');
    await checkFocusStyle('[data-stage-link="analisis"]', 'paso de etapa');
    await checkFocusStyle('.process-map-wrap > summary', 'summary del mapa');
    await checkFocusStyle('.map-process[data-map-process="P1"]', 'proceso del mapa');
    await checkFocusStyle('#naming-year', 'campo de año');
    await checkFocusStyle('#naming-process', 'select de proceso');
    await checkFocusStyle('#copy-code', 'botón copiar nomenclatura');
    await goStage(page, 'analisis');
    await checkFocusStyle('[data-copy-prompt="p1"]', 'botón copiar prompt');
    await checkFocusStyle('.verify-details > summary', 'summary de verificación');
    await checkFocusStyle('#progress-P1', 'casilla de progreso');
    await goStage(page, 'entrega');
    await checkFocusStyle('.checklist-item input', 'casilla de checklist');
    await changeProfile(page);
    await enterProfile(page, 'abogado');
    await checkFocusStyle('a[data-config-key="kanban"]', 'enlace de supervisión');
    expect(counters.length).toBe(14);
  });

  test('etiquetas, ayudas y errores asociados en el asistente de nomenclatura', async ({ page }) => {
    await enterAssistente(page);
    const fields = ['naming-year', 'naming-correlative', 'naming-surname', 'naming-process', 'naming-doc-type', 'naming-version', 'naming-extension'];
    for (const id of fields) {
      const label = page.locator(`label[for="${id}"]`);
      await expect(label).toBeVisible();
      const labelText = (await label.textContent()).trim();
      expect(labelText.length).toBeGreaterThan(1);
      const describedBy = await page.locator('#' + id).getAttribute('aria-describedby');
      expect(describedBy).toContain(id + '-help');
      expect(describedBy).toContain(id + '-error');
      const helpText = (await page.locator('#' + id + '-help').textContent()).trim();
      expect(helpText.length).toBeGreaterThan(5);
    }

    const corr = page.locator('#naming-correlative');
    await corr.focus();
    await expect(page.locator('#naming-correlative-error')).toHaveText('');
    await corr.blur();
    await expect(corr).toHaveAttribute('aria-invalid', 'true');
    const errorText = await page.locator('#naming-correlative-error').textContent();
    expect(errorText).toContain('1 y 999');
    await corr.fill('0');
    await expect(corr).toHaveAttribute('aria-invalid', 'true');
    await expect(page.locator('#naming-correlative-error')).toContainText('1 y 999');
    await expect(page.locator('#naming-correlative-error')).toContainText(/corrig|introduce|escribe/i);

    // El error se anuncia al intentar enviar/copiar sin generar salida falsa.
    await page.locator('#naming-form').evaluate((form) => form.requestSubmit ? form.requestSubmit() : form.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true })));
    await expect(page.locator('#anuncios')).toContainText('Revisa los campos marcados');
    await expect(page.locator('#copy-code')).toHaveAttribute('aria-disabled', 'true');

    await corr.fill('1');
    await expect(corr).not.toHaveAttribute('aria-invalid', 'true');
    await expect(page.locator('#naming-correlative-error')).toHaveText('');
  });

  test('regiones en vivo y confirmaciones sin mover el foco ni simular éxito', async ({ page }) => {
    await installClipboardMock(page);
    await enterAssistente(page, 'analisis');
    const live = page.locator('#anuncios');
    await expect(live).toHaveAttribute('role', 'status');
    await expect(live).toHaveAttribute('aria-live', 'polite');
    await expect(live).toHaveAttribute('aria-atomic', 'true');
    await expect(page.locator('[role="alert"]')).toHaveCount(0);
    await expect(page.locator('dialog')).toHaveCount(0);

    const copy = page.locator('[data-copy-prompt="p1"]');
    await copy.focus();
    await page.keyboard.press('Enter');
    await expect(live).toContainText('copiado correctamente');
    await expect(copy).toBeFocused();
    await expect(page.locator('[data-prompt-feedback="p1"]')).toHaveText('Prompt copiado.');

    // Un estado de casilla no mueve el foco ni abre diálogos.
    await goStage(page, 'entrega');
    const chk = page.locator('#chk-citations');
    await chk.focus();
    await page.keyboard.press('Space');
    await expect(live).toContainText('Verificación marcada.');
    await expect(chk).toBeFocused();

    // Fallo de portapapeles en una página nueva.
    const page2 = await page.context().newPage();
    await installClipboardMock(page2, { fail: true, execResult: false });
    await enterAssistente(page2, 'analisis');
    const copy2 = page2.locator('[data-copy-prompt="p2"]');
    await copy2.click();
    await expect(page2.locator('#anuncios')).toContainText('No se pudo copiar el prompt automáticamente');
    await expect(page2.locator('#anuncios')).not.toContainText('copiado correctamente');
    await expect(copy2).toBeFocused();
    await expect(page2.locator('[data-prompt-fallback="p2"]')).toBeVisible();
    await page2.close();
  });

  test('reflujo sin desplazamiento horizontal en 320, 360, 768, 1024 y 1280 px', async ({ page }) => {
    await configure(page, VALID_CONFIG);
    for (const width of [320, 360, 768, 1024, 1280]) {
      await page.setViewportSize({ width, height: 900 });
      await gotoPortal(page);
      const check = async (label) => {
        const metrics = await page.evaluate(() => ({
          scrollWidth: document.documentElement.scrollWidth,
          innerWidth: window.innerWidth,
          h1Visible: (() => {
            const h1 = document.querySelector('#contenido h1');
            if (!h1) return false;
            const rect = h1.getBoundingClientRect();
            return rect.width > 0 && rect.height > 0;
          })(),
          demoVisible: (() => {
            const el = document.querySelector('.demo-notice');
            if (!el) return false;
            const rect = el.getBoundingClientRect();
            return rect.width > 0 && rect.height > 0;
          })()
        }));
        expect(metrics.h1Visible, label + ' h1 oculto en ' + width).toBe(true);
        expect(metrics.demoVisible, label + ' aviso oculto en ' + width).toBe(true);
        expect(
          metrics.scrollWidth <= metrics.innerWidth + 1,
          label + ' desborda en ' + width + ': ' + JSON.stringify(metrics)
        ).toBe(true);
      };

      await check('perfil ' + width);
      await enterProfile(page, 'cliente');
      await check('cliente ' + width);

      await changeProfile(page);
      await enterProfile(page, 'asistente');
      await check('admision ' + width);
      // Estado de error y salidas largas dentro del contenedor.
      await page.locator('#naming-surname').fill('ApellidoExtremadamenteLargoParaProbarElReflujoVehicular');
      await page.locator('#naming-correlative').fill('999');
      await page.locator('#naming-process').selectOption('P4');
      await page.locator('#naming-doc-type').selectOption('BorradorEscrito');
      await page.locator('#naming-extension').selectOption('.docx');
      await page.locator('#naming-version').fill('999');
      await check('admision con salidas ' + width);

      await goStage(page, 'analisis');
      await check('analisis ' + width);
      await page.locator('#card-P1 details.verify-details summary').click();
      await check('analisis detalle ' + width);

      await goStage(page, 'entrega');
      await check('entrega ' + width);

      await changeProfile(page);
      await enterProfile(page, 'abogado');
      await check('supervision ' + width);
    }
  });

  test('zoom de texto al 200 %: viewport equivalente de 640 px sin pérdida ni corte', async ({ page }) => {
    await configure(page, VALID_CONFIG);
    await installClipboardMock(page);
    await page.setViewportSize({ width: 640, height: 900 });
    await gotoPortal(page);
    const assertNoOverflow = async (label) => {
      const metrics = await page.evaluate(() => ({
        scrollWidth: document.documentElement.scrollWidth,
        innerWidth: window.innerWidth,
        bodyFontSize: parseFloat(getComputedStyle(document.body).fontSize),
        clipped: Array.from(document.querySelectorAll('#contenido button, #contenido a, #contenido input, #contenido select'))
          .filter((el) => {
            const rect = el.getBoundingClientRect();
            const style = getComputedStyle(el);
            return rect.width > 0 && rect.height > 0 && style.visibility !== 'hidden' &&
              (rect.right > window.innerWidth + 1 || rect.left < -1);
          })
          .map((el) => el.id || el.getAttribute('data-config-key') || el.tagName)
      }));
      expect(metrics.bodyFontSize).toBeGreaterThanOrEqual(16);
      expect(metrics.scrollWidth <= metrics.innerWidth + 1, label + ': ' + JSON.stringify(metrics)).toBe(true);
      expect(metrics.clipped, label + ' controles cortados').toEqual([]);
    };

    await assertNoOverflow('perfil');
    await enterProfile(page, 'cliente');
    await assertNoOverflow('cliente');
    await expect(page.locator('a[data-config-key="formulario"]')).toBeVisible();

    await changeProfile(page);
    await enterProfile(page, 'asistente');
    await assertNoOverflow('admision');
    await page.locator('#naming-correlative').fill('1');
    await page.locator('#naming-surname').fill('Gómez');
    await page.locator('#naming-process').selectOption('P4');
    await page.locator('#naming-doc-type').selectOption('BorradorEscrito');
    await page.locator('#naming-extension').selectOption('.docx');
    await expect(page.locator('#out-file')).toHaveText('EXP-2026-001_P4_BorradorEscrito_v1.docx');
    await assertNoOverflow('admision con salidas');

    await goStage(page, 'analisis');
    await assertNoOverflow('analisis');
    await page.locator('[data-copy-prompt="p1"]').click();
    await expect(page.locator('[data-prompt-feedback="p1"]')).toHaveText('Prompt copiado.');
    await page.locator('#progress-P1').check();
    await expect(page.locator('#card-P1 .status-pill')).toContainText('Hecho');

    await goStage(page, 'entrega');
    await assertNoOverflow('entrega');
    await page.locator('#chk-citations').check();
    await assertNoOverflow('entrega marcada');
  });

  test('objetivos táctiles de al menos 44 × 44 px en escritorio y móvil', async ({ page }) => {
    await configure(page, VALID_CONFIG);
    const viewports = [{ width: 1280, height: 900 }, { width: 360, height: 740 }];
    for (const viewport of viewports) {
      await page.setViewportSize(viewport);
      await gotoPortal(page);
      const measure = async (label) => {
        const small = await page.evaluate(() => {
          const candidates = Array.from(document.querySelectorAll(
            'button, a[href], input, select, summary, [tabindex="0"]'
          ));
          const results = [];
          for (const el of candidates) {
            if (el.closest('.sr-only') || el.id === 'contenido' || el.closest('#print-sheet')) continue;
            if (el.matches('h1[tabindex="-1"], h2[tabindex="-1"], h3[tabindex="-1"]')) continue;
            if (el.disabled) continue;
            let rect = el.getBoundingClientRect();
            if (rect.width === 0 || rect.height === 0) continue;
            const style = getComputedStyle(el);
            if (style.visibility === 'hidden' || style.display === 'none') continue;
            // Para casillas nativas, el área activable incluye su etiqueta asociada.
            if (el.matches('input[type="checkbox"]')) {
              const label = el.closest('label') || (el.id && document.querySelector('label[for="' + el.id + '"]'));
              if (label) rect = label.getBoundingClientRect();
            }
            // Enlaces dentro de párrafos quedan exceptuados por la especificación.
            if (el.matches('a') && el.closest('p')) continue;
            if (rect.width < 43.5 || rect.height < 43.5) {
              results.push({
                tag: el.tagName,
                id: el.id,
                cls: el.className && String(el.className).slice(0, 60),
                text: (el.textContent || '').trim().slice(0, 40),
                w: Math.round(rect.width * 10) / 10,
                h: Math.round(rect.height * 10) / 10
              });
            }
          }
          return results;
        });
        expect(small, label + ' en ' + viewport.width + 'px').toEqual([]);
      };

      await measure('perfil');
      await enterProfile(page, 'cliente');
      await measure('cliente');
      await changeProfile(page);
      await enterProfile(page, 'asistente');
      await measure('admision');
      await goStage(page, 'analisis');
      await measure('analisis');
      await goStage(page, 'entrega');
      await measure('entrega');
      await changeProfile(page);
      await enterProfile(page, 'abogado');
      await measure('supervision');
    }
  });

  test('movimiento reducido, sin animaciones automáticas y estados no dependientes del color', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await gotoPortal(page);
    expect(await page.evaluate(() => window.matchMedia('(prefers-reduced-motion: reduce)').matches)).toBe(true);
    const motion = await page.evaluate(() => {
      const selectors = ['body', '.skip-link', '.btn', '.profile-card', '.stage-step', '.card', '.prompt-fallback'];
      const values = selectors.map((selector) => {
        const el = document.querySelector(selector);
        if (!el) return null;
        const style = getComputedStyle(el);
        return {
          selector,
          transitionDuration: style.transitionDuration,
          animationName: style.animationName,
          animationDuration: style.animationDuration
        };
      }).filter(Boolean);
      return {
        values,
        media: document.querySelectorAll('video, audio, marquee').length
      };
    });
    expect(motion.media).toBe(0);
    for (const item of motion.values) {
      expect(item.transitionDuration, item.selector).toBe('0s');
      expect(item.animationName, item.selector).toBe('none');
      expect(item.animationDuration, item.selector).toBe('0s');
    }

    await enterAssistente(page, 'analisis');
    await expect(page.locator('#card-P1 .status-pill')).toContainText('Pendiente');
    await expect(page.locator('#card-P1 .status-pill svg')).toHaveCount(1);
    await expect(page.locator('#card-P1 .status-pill')).not.toContainText('Hecho');
    await page.locator('#progress-P1').check();
    await expect(page.locator('#card-P1 .status-pill')).toContainText('Hecho');
    await expect(page.locator('#card-P1 .status-pill svg')).toHaveCount(1);

    // Enlaces en párrafos distinguibles por subrayado además del color.
    const linkProbe = await page.evaluate(() => {
      const main = document.querySelector('#contenido');
      const p = document.createElement('p');
      const a = document.createElement('a');
      a.href = '#/perfil';
      a.textContent = 'Enlace de prueba';
      p.appendChild(a);
      main.appendChild(p);
      const style = getComputedStyle(a);
      const result = { underline: style.textDecorationLine, color: style.color };
      p.remove();
      return result;
    });
    expect(linkProbe.underline).toContain('underline');
    expect(linkProbe.color).toBe('rgb(180, 83, 9)');

    // Errores con texto e icono/estado además de color.
    await goStage(page, 'admision');
    await page.locator('#naming-correlative').focus();
    await page.locator('#naming-correlative').blur();
    await expect(page.locator('#naming-correlative')).toHaveAttribute('aria-invalid', 'true');
    await expect(page.locator('#naming-correlative-error')).not.toHaveText('');
  });
});
