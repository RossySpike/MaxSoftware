'use strict';

const { test, expect } = require('@playwright/test');
const {
  gotoPortal, configure, watchErrors, enterProfile, goStage,
  changeProfile, VALID_CONFIG
} = require('./helpers.cjs');

test.describe('Selección de perfil y vistas por rol', () => {
  test('selección inicial: tres perfiles ordenados, solo el botón explícito entra', async ({ page }) => {
    await gotoPortal(page);
    await expect(page.locator('.profile-card')).toHaveCount(3);
    await expect(page.locator('.profile-title')).toHaveText([
      'Cliente', 'Asistente Legal', 'Abogado Supervisor'
    ]);
    await expect(page.locator('.profile-card button')).toHaveText([
      'Iniciar Solicitud de Consulta Legal',
      'Entrar al espacio de trabajo',
      'Revisar expedientes'
    ]);
    await expect(page.locator('#change-profile-btn')).toHaveCount(0);
    await expect(page.locator('.profile-icon svg')).toHaveCount(3);

    // Pulsar una zona no interactiva de la tarjeta no entra al perfil.
    await page.locator('.profile-card').nth(0).locator('.profile-title').click();
    await page.locator('.profile-card').nth(1).locator('.profile-purpose').click();
    await expect(page).toHaveURL(/#\/perfil$/);
    await expect(page.locator('#contenido h1')).toHaveText('¿Cómo vas a usar la suite?');

    // Teclado: Enter sobre Cliente y Espacio sobre Asistente.
    const clientBtn = page.locator('[data-profile="cliente"]');
    await clientBtn.focus();
    await page.keyboard.press('Enter');
    await expect(page).toHaveURL(/#\/cliente$/);
    await expect(page.locator('#contenido h1')).toHaveText('Solicitud de consulta legal');
    expect(await page.evaluate(() => document.activeElement && document.activeElement.tagName)).toBe('H1');

    await changeProfile(page);
    const assistantBtn = page.locator('[data-profile="asistente"]');
    await assistantBtn.focus();
    await page.keyboard.press('Space');
    await expect(page).toHaveURL(/#\/espacio\/admision$/);
    await expect(page.locator('#stage-heading')).toHaveText('Admisión y Expediente');
  });

  test('el perfil no se recuerda tras recargar', async ({ page }) => {
    await gotoPortal(page);
    await enterProfile(page, 'abogado');
    await expect(page.locator('#contenido h1')).toHaveText('Supervisión de expedientes');
    await page.reload();
    await expect(page).toHaveURL(/#\/perfil$/);
    await expect(page.locator('#contenido h1')).toHaveText('¿Cómo vas a usar la suite?');
    await expect(page.locator('.profile-card')).toHaveCount(3);
  });

  test('Cliente: acción única, avisos y estado no disponible sin navegar', async ({ page }) => {
    const errors = watchErrors(page);
    const popups = [];
    page.on('popup', (popup) => popups.push(popup));
    await gotoPortal(page);
    await enterProfile(page, 'cliente');

    await expect(page.locator('#contenido h1')).toHaveText('Solicitud de consulta legal');
    await expect(page.locator('.client-lead')).toHaveText(
      'Complete su solicitud en el formulario seguro. No comparta datos por otro medio.'
    );
    await expect(page.locator('.client-note')).toHaveText(
      'Al enviar el formulario, CryptPad le mostrará su comprobante de registro.'
    );
    await expect(page.locator('#change-profile-btn')).toBeVisible();
    await expect(page.locator('.demo-notice')).toBeVisible();

    // Sin configuración: acción deshabilitada con motivo.
    const action = page.locator('[data-config-key="formulario"]');
    await expect(action).toHaveCount(1);
    await expect(action).toHaveClass(/btn-unavailable/);
    await expect(action).toHaveAttribute('aria-disabled', 'true');
    await expect(action).toContainText('Pendiente de configuración');
    const describedBy = await action.getAttribute('aria-describedby');
    await expect(page.locator('#' + describedBy)).toContainText('Pendiente de configuración');
    await action.focus();
    await page.keyboard.press('Enter');
    await page.keyboard.press('Space');
    await action.click({ force: true });
    await expect(page).toHaveURL(/#\/cliente$/);
    await expect(page.locator('#anuncios')).toContainText('Pendiente de configuración');
    expect(popups).toEqual([]);

    // No muestra procesos, prompts, nomenclatura, checklist ni supervisión.
    await expect(page.locator('#naming-assistant')).toHaveCount(0);
    await expect(page.locator('#quality-checklist')).toHaveCount(0);
    await expect(page.locator('.process-card')).toHaveCount(0);
    await expect(page.locator('[data-copy-prompt]')).toHaveCount(0);
    await expect(page.locator('.supervision-card')).toHaveCount(0);
    await expect(page.locator('#contenido input, #contenido select, #contenido textarea')).toHaveCount(0);
    expect(errors.pageErrors).toEqual([]);
  });

  test('Cliente: enlace válido abre el formulario en pestaña nueva sin alterar el portal', async ({ page, context }) => {
    await configure(page, { formulario: '  ' + VALID_CONFIG.formulario + '  ' });
    await context.route('https://tools.example.test/**', (route) => route.fulfill({
      status: 200,
      contentType: 'text/html',
      body: '<!doctype html><html><body><h1>Formulario de prueba</h1></body></html>'
    }));
    await gotoPortal(page);
    await enterProfile(page, 'cliente');

    const link = page.locator('a[data-config-key="formulario"]');
    await expect(link).toHaveAttribute('href', VALID_CONFIG.formulario);
    await expect(link).toHaveAttribute('target', '_blank');
    await expect(link).toHaveAttribute('rel', 'noopener noreferrer');
    await expect(link).toHaveAccessibleName(/se abre en una pestaña nueva en CryptPad/);

    const popupPromise = context.waitForEvent('page');
    await link.click();
    const popup = await popupPromise;
    await popup.waitForLoadState('domcontentloaded');
    await expect(popup).toHaveURL(VALID_CONFIG.formulario);
    expect(await popup.evaluate(() => window.opener)).toBeNull();
    await popup.close();

    await expect(page).toHaveURL(/#\/cliente$/);
    await expect(page.locator('#contenido h1')).toHaveText('Solicitud de consulta legal');
  });

  test('Asistente Legal: cáscara inicial, tres pasos libres y contexto de caso', async ({ page }) => {
    const errors = watchErrors(page);
    await gotoPortal(page);
    await enterProfile(page, 'asistente');

    await expect(page.locator('#contenido h1')).toHaveCount(1);
    await expect(page.locator('#contenido h1')).toHaveText('Espacio de trabajo');
    await expect(page.locator('.preview-notice')).toContainText(
      'Vista previa de perfil. Los permisos reales se aplican en CryptPad y Prudencia.ai.'
    );
    await expect(page.locator('#case-code')).toHaveText('Sin código de caso');
    await expect(page.locator('.case-header')).toContainText('Caso de trabajo:');
    await expect(page.locator('#generate-code-btn')).toBeVisible();
    await expect(page.locator('#change-profile-btn')).toBeVisible();
    await expect(page.locator('.stage-stepper')).toHaveAttribute('aria-label', 'Etapas del trabajo');
    await expect(page.locator('.stage-step')).toHaveCount(3);
    await expect(page.locator('.stage-step-title')).toHaveText([
      'Admisión y Expediente', 'Análisis Jurídico IA', 'Control y Entrega'
    ]);
    await expect(page.locator('#stage-heading')).toHaveText('Admisión y Expediente');
    await expect(page.locator('#stage-heading')).toHaveAttribute('tabindex', '-1');
    await expect(page.locator('.progress-help')).toHaveText(
      'El avance es manual y solo vive en esta sesión; no se sincroniza con CryptPad ni Prudencia.ai.'
    );

    // Cambio libre de etapa aunque no haya progreso.
    await goStage(page, 'analisis');
    await expect(page.locator('#stage-heading')).toHaveText('Análisis Jurídico IA');
    await expect(page.locator('[data-stage-link="analisis"]')).toHaveAttribute('aria-current', 'step');
    await goStage(page, 'entrega');
    await expect(page.locator('#stage-heading')).toHaveText('Control y Entrega');
    await goStage(page, 'admision');
    await expect(page.locator('#stage-heading')).toHaveText('Admisión y Expediente');

    // No existe aprobación ni firma local.
    const bodyText = await page.locator('body').innerText();
    expect(bodyText.toLowerCase()).not.toContain('aprobar expediente');
    expect(bodyText.toLowerCase()).not.toContain('firmar');
    expect(errors.pageErrors).toEqual([]);
  });

  test('Abogado Supervisor: tres accesos, sin edición ni aprobación, independencia de claves', async ({ page }) => {
    await configure(page, {
      kanban: VALID_CONFIG.kanban,
      calendario: 'http://inseguro.example.test/calendario',
      borradores: VALID_CONFIG.borradores
    });
    await gotoPortal(page);
    await enterProfile(page, 'abogado');

    await expect(page.locator('#contenido h1')).toHaveText('Supervisión de expedientes');
    await expect(page.locator('.supervision-card')).toHaveCount(3);
    await expect(page.locator('.supervision-card h2')).toHaveText([
      'Tablero Kanban de Estados', 'Calendario de Plazos', 'Carpeta 04_Borradores_Escritos'
    ]);
    await expect(page.locator('.supervision-card .tool-badge')).toHaveText(['CryptPad', 'CryptPad', 'CryptPad']);
    await expect(page.locator('.supervision-notice')).toHaveText(
      'Vista de solo supervisión. La revisión y aprobación de los borradores se realizan en CryptPad y Prudencia.ai; este portal no aprueba ni notifica.'
    );
    await expect(page.locator('.preview-notice')).toBeVisible();
    await expect(page.locator('#change-profile-btn')).toBeVisible();

    // kanban y borradores disponibles; solo calendario deshabilitado.
    await expect(page.locator('.supervision-card').nth(0).locator('a')).toHaveAttribute('href', VALID_CONFIG.kanban);
    await expect(page.locator('.supervision-card').nth(1).locator('button[aria-disabled="true"]'))
      .toContainText('Pendiente de configuración');
    await expect(page.locator('.supervision-card').nth(2).locator('a')).toHaveAttribute('href', VALID_CONFIG.borradores);

    // Sin checklist, prompts, nomenclatura, edición ni aprobación.
    await expect(page.locator('#quality-checklist')).toHaveCount(0);
    await expect(page.locator('#naming-assistant')).toHaveCount(0);
    await expect(page.locator('[data-copy-prompt]')).toHaveCount(0);
    await expect(page.locator('#contenido input, #contenido select, #contenido textarea')).toHaveCount(0);
    const text = (await page.locator('#contenido').innerText()).toLowerCase();
    ['aprobar', 'rechazar', 'editar', 'comentar', 'notificar'].forEach((word) => {
      expect(text).not.toContain(word);
    });
  });

  test('Cambiar de perfil oculta estado ajeno y conserva solo el estado de sesión propio', async ({ page }) => {
    await gotoPortal(page);
    await enterProfile(page, 'asistente');
    await goStage(page, 'analisis');
    await page.locator('#progress-P2').check();
    await goStage(page, 'entrega');
    await page.locator('#chk-citations').check();
    await goStage(page, 'admision');
    await page.locator('#naming-surname').fill('ApellidoSecreto');
    await page.locator('#naming-correlative').fill('7');
    await page.locator('#naming-process').selectOption('P2');
    await page.locator('#naming-doc-type').selectOption('Cronologia');
    await page.locator('#naming-extension').selectOption('.pdf');
    await expect(page.locator('#case-code')).toHaveText('EXP-2026-007');

    await changeProfile(page);
    await enterProfile(page, 'abogado');
    const supervisionText = await page.locator('body').innerText();
    expect(supervisionText).not.toContain('ApellidoSecreto');
    expect(supervisionText).not.toContain('EXP-2026-007');
    expect(supervisionText).not.toContain('Hecho');
    await expect(page.locator('#case-code')).toHaveCount(0);

    await changeProfile(page);
    await enterProfile(page, 'asistente');
    await expect(page.locator('#stage-heading')).toHaveText('Admisión y Expediente');
    await expect(page.locator('#case-code')).toHaveText('EXP-2026-007');
    await expect(page.locator('#naming-surname')).toHaveValue('ApellidoSecreto');
    await goStage(page, 'analisis');
    expect(await page.locator('#progress-P2').isChecked()).toBe(true);
    await expect(page.locator('#card-P2 .status-pill')).toContainText('Hecho');
    await goStage(page, 'entrega');
    expect(await page.locator('#chk-citations').isChecked()).toBe(true);

    const storage = await page.evaluate(() => ({
      local: window.localStorage.length,
      session: window.sessionStorage.length,
      cookies: document.cookie
    }));
    expect(storage).toEqual({ local: 0, session: 0, cookies: '' });
  });
});
