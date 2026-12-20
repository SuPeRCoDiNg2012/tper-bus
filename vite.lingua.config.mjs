/* Build del dizionario inglese: produce ui/lingua.js, caricato dal motore
 * solo quando la lingua attiva è l'inglese. Chi usa l'italiano non lo scarica
 * all'avvio. */

import { defineConfig } from 'vite';

export default defineConfig({
  base: './',
  publicDir: false,
  build: {
    outDir: 'ui',
    emptyOutDir: false,
    copyPublicDir: false,
    target: 'es2020',
    minify: 'terser',
    terserOptions: {
      compress: true,
      mangle: true,
      format: { comments: false, ascii_only: true }
    },
    lib: {
      entry: 'lingua.js',
      formats: ['es'],
      fileName: () => 'lingua.js'
    }
  }
});
