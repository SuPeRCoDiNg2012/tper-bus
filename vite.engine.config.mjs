/* Build del motore dell'app: i moduli ESM e app.js in un unico app.min.js
 * classico (IIFE), caricato con defer da index.html come prima. */

import { defineConfig } from 'vite';

export default defineConfig({
  base: './',
  publicDir: false,
  build: {
    outDir: '.tmp-motore',
    emptyOutDir: true,
    copyPublicDir: false,
    target: 'es2020',
    minify: 'terser',
    terserOptions: {
      // pure_getters è sicuro qui: il motore non usa getter con effetti
      // collaterali. passes 3 recupera i byte delle nuove voci di ricerca.
      compress: { passes: 3, pure_getters: true },
      mangle: true,
      format: { comments: false, ascii_only: true }
    },
    lib: {
      entry: 'app.js',
      formats: ['iife'],
      name: 'MuoviMotore',
      fileName: () => 'app.min.js'
    }
  }
});
