/* Build dell'involucro dell'app (markup statico e CSS storico):
 * produce ui/app.js (IIFE classico, eseguito prima dei defer) e ui/app.css
 * senza cancellare gli altri bundle. */

import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  base: './',
  define: {
    'process.env.NODE_ENV': JSON.stringify('production')
  },
  build: {
    outDir: 'ui',
    emptyOutDir: false,
    target: 'es2022',
    cssTarget: 'es2020',
    lib: {
      entry: 'src/app/main.jsx',
      formats: ['iife'],
      name: 'MuoviAppShell',
      fileName: () => 'app.js',
      cssFileName: 'app'
    }
  }
});
