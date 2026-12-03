#!/usr/bin/env node
'use strict';

/*
 * Lancia Gradle usando la toolchain locale scaricata in .toolchain, se c'è.
 * In questo modo `npm run build:debug` / `build:aab` funzionano anche senza
 * JAVA_HOME e ANDROID_HOME impostati a mano nella shell.
 *
 * Uso: node scripts/build-android.js assembleDebug
 */

const fs = require('fs');
const path = require('path');
const { spawnSync } = require('child_process');

const radice = path.resolve(__dirname, '..');
const android = path.join(radice, 'android');
const toolchain = path.join(radice, '.toolchain');

function primaCartella(percorso) {
  if (!fs.existsSync(percorso)) return null;
  const voci = fs.readdirSync(percorso, { withFileTypes: true })
    .filter((voce) => voce.isDirectory())
    .map((voce) => path.join(percorso, voce.name))
    .sort();
  return voci.length ? voci[voci.length - 1] : null;
}

const jdk = primaCartella(path.join(toolchain, 'jdk'));
const sdk = path.join(toolchain, 'android-sdk');
const env = { ...process.env };

if (jdk && fs.existsSync(path.join(jdk, 'bin', process.platform === 'win32' ? 'java.exe' : 'java'))) {
  env.JAVA_HOME = jdk;
}
if (fs.existsSync(path.join(sdk, 'platform-tools'))) {
  env.ANDROID_HOME = sdk;
  env.ANDROID_SDK_ROOT = sdk;
}

const gradle = path.join(android, process.platform === 'win32' ? 'gradlew.bat' : 'gradlew');
const argomenti = process.argv.slice(2);
if (!argomenti.length) {
  console.error('Specifica un task Gradle, per esempio: assembleDebug, assembleRelease, bundleRelease');
  process.exit(2);
}

const comando = process.platform === 'win32'
  ? `"${gradle}" ${[...argomenti, '--console=plain'].map((a) => `"${a}"`).join(' ')}`
  : gradle;
const risultato = spawnSync(comando, process.platform === 'win32' ? undefined : [...argomenti, '--console=plain'], {
  cwd: android,
  env,
  stdio: 'inherit',
  shell: process.platform === 'win32'
});

if (risultato.error) {
  console.error(risultato.error.message);
  process.exit(1);
}
process.exit(risultato.status === null ? 1 : risultato.status);
