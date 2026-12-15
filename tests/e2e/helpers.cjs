'use strict';

const path = require('node:path');
const { pathToFileURL } = require('node:url');
const { expect } = require('@playwright/test');

const PORTAL_DIR = path.resolve(__dirname, '../../portal');
const PORTAL_URL = pathToFileURL(path.join(PORTAL_DIR, 'index.html')).href;

const VALID_CONFIG = {
  formulario: 'https://tools.example.test/cryptpad/formulario',
  carpeta: 'https://tools.example.test/cryptpad/carpeta',
  indice: 'https://tools.example.test/cryptpad/indice',
  kanban: 'https://tools.example.test/cryptpad/kanban',
  calendario: 'https://tools.example.test/cryptpad/calendario',
  borradores: 'https://tools.example.test/cryptpad/borradores',
  prudencia: 'https://tools.example.test/prudencia/espacio'
};

// Inyecta valores de configuración antes de que se ejecute config.js.
// El setter fusiona los valores de prueba sobre el objeto definido por el portal.
async function configure(page, overrides) {
  await page.addInitScript((config) => {
    let value;
    try {
      Object.defineProperty(window, 'MAX_HUB_CONFIG', {
        configurable: true,
        enumerable: true,
        get() { return value; },
        set(next) {
          value = next;
          if (next && typeof next === 'object' && config && typeof config === 'object') {
            Object.keys(config).forEach((key) => { next[key] = config[key]; });
          }
        }
      });
    } catch (error) {
      window.__configDefineFailed = String(error);
    }
  }, overrides || {});
}

// Simula el portapapeles y document.execCommand('copy').
// options.fail = true => navigator.clipboard.writeText rechaza.
// options.execResult = true/false => resultado del respaldo execCommand.
async function installClipboardMock(page, options = {}) {
  const fail = options.fail === true;
  const execResult = options.execResult === true;
  await page.addInitScript((settings) => {
    window.__copyState = {
      writes: [],
      reads: 0,
      execCalls: [],
      execResult: settings.execResult === true
    };
    const clipboard = {
      writeText(text) {
        if (settings.fail) {
          return Promise.reject(new Error('Permiso de portapapeles denegado'));
        }
        window.__copyState.writes.push(String(text));
        return Promise.resolve();
      },
      readText() {
        window.__copyState.reads += 1;
        return Promise.reject(new Error('Lectura de portapapeles no permitida en pruebas'));
      }
    };
    try {
      Object.defineProperty(navigator, 'clipboard', {
        configurable: true,
        get() { return clipboard; }
      });
    } catch (error) {
      Object.defineProperty(Navigator.prototype, 'clipboard', {
        configurable: true,
        get() { return clipboard; }
      });
    }
    try {
      Object.defineProperty(window, 'isSecureContext', {
        configurable: true,
        get() { return true; }
      });
    } catch (error) {
      // Algunos motores no permiten redefinir isSecureContext; no es crítico.
    }
    const originalExec = typeof document.execCommand === 'function'
      ? document.execCommand.bind(document)
      : null;
    document.execCommand = function (command) {
      if (command === 'copy') {
        const active = document.activeElement;
        const value = active && typeof active.value === 'string'
          ? active.value
          : String(window.getSelection ? window.getSelection() : '');
        window.__copyState.execCalls.push({ command, value });
        return !!window.__copyState.execResult;
      }
      return originalExec ? originalExec.apply(document, arguments) : false;
    };
  }, { fail, execResult });
}

async function gotoPortal(page, hash = '') {
  await page.goto(PORTAL_URL + (hash || ''));
  await page.waitForSelector('#app main#contenido');
}

function watchErrors(page) {
  const consoleErrors = [];
  const pageErrors = [];
  page.on('console', (message) => {
    if (message.type() === 'error') consoleErrors.push(message.text());
  });
  page.on('pageerror', (error) => pageErrors.push(String(error)));
  return { consoleErrors, pageErrors };
}

async function enterProfile(page, profile) {
  await page.locator(`[data-profile="${profile}"]`).click();
  if (profile === 'asistente') {
    await expect(page).toHaveURL(/#\/espacio\/(admision|analisis|entrega)$/);
  } else {
    const expected = profile === 'cliente' ? '#/cliente' : '#/supervision';
    await expect(page).toHaveURL(new RegExp(expected.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '$'));
  }
  await page.waitForSelector('#contenido h1');
}

async function enterAssistente(page, stage = 'admision') {
  await gotoPortal(page);
  await enterProfile(page, 'asistente');
  const current = await page.evaluate(() => window.location.hash);
  if (current !== '#/espacio/' + stage) {
    await goStage(page, stage);
  }
}

async function goStage(page, stage) {
  await page.locator(`[data-stage-link="${stage}"]`).click();
  await expect(page).toHaveURL(new RegExp('#/espacio/' + stage + '$'));
  await expect(page.locator('#stage-heading')).toBeVisible();
}

async function fillNaming(page, values = {}) {
  const data = Object.assign({
    year: '2026',
    correlative: '1',
    surname: 'Gómez',
    process: 'P4',
    docType: 'BorradorEscrito',
    version: '1',
    extension: '.docx'
  }, values);
  await page.locator('#naming-year').fill(String(data.year));
  await page.locator('#naming-correlative').fill(String(data.correlative));
  await page.locator('#naming-surname').fill(String(data.surname));
  await page.locator('#naming-process').selectOption(String(data.process));
  await page.locator('#naming-doc-type').selectOption(String(data.docType));
  await page.locator('#naming-version').fill(String(data.version));
  await page.locator('#naming-extension').selectOption(String(data.extension));
}

async function changeProfile(page) {
  await page.locator('#change-profile-btn').click();
  await expect(page).toHaveURL(/#\/perfil$/);
  await expect(page.locator('#contenido h1')).toHaveText('¿Cómo vas a usar la suite?');
}

function trackRequests(page) {
  const requests = [];
  page.on('request', (request) => requests.push(request.url()));
  return requests;
}

module.exports = {
  PORTAL_DIR,
  PORTAL_URL,
  VALID_CONFIG,
  configure,
  installClipboardMock,
  gotoPortal,
  watchErrors,
  enterProfile,
  enterAssistente,
  goStage,
  fillNaming,
  changeProfile,
  trackRequests
};
