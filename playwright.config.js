'use strict';

const { defineConfig, devices } = require('@playwright/test');

const PORTA = Number(process.env.PORTA_E2E || 8124);
const ORIGINE = 'http://127.0.0.1:' + PORTA;

/* Test end-to-end sui flussi che si rompono davvero. Il server è quello di
 * e2e/server.js (niente dipendenze) e la rete esterna è bloccata nei test:
 * mappa, HelloBus e Nominatim non devono rendere instabile il risultato. */

module.exports = defineConfig({
  testDir: './e2e',
  timeout: 45000,
  // In CI un test.only rimasto per sbaglio non deve far passare la suite
  // saltando tutti gli altri.
  forbidOnly: !!process.env.CI,
  expect: { timeout: 10000 },
  fullyParallel: false,
  workers: 1,
  reporter: [['list']],
  use: {
    baseURL: ORIGINE,
    serviceWorkers: 'block',
    trace: 'off',
    screenshot: 'off'
  },
  projects: [
    { name: 'desktop', testIgnore: /pwa\.spec\.js/, use: { ...devices['Desktop Chrome'] } },
    { name: 'telefono', testIgnore: /pwa\.spec\.js/, use: { ...devices['Pixel 7'] } },
    // Il service worker è spento negli altri test: qui si accende davvero per
    // verificare che l'app installata riapra senza rete.
    {
      name: 'pwa',
      testMatch: /pwa\.spec\.js/,
      use: { ...devices['Desktop Chrome'], serviceWorkers: 'allow' }
    }
  ],
  webServer: {
    command: 'node e2e/server.js',
    url: ORIGINE + '/',
    reuseExistingServer: !process.env.PORTA_E2E,
    timeout: 30000
  }
});
