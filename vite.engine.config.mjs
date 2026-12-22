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
      compress: { passes: 2 },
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
