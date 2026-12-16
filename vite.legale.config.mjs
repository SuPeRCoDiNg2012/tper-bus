/* Build delle pagine legali: stesso schema di vite.config.mjs, ma produce
 * ui/legale.js e ui/legale.css senza cancellare il bundle admin già in ui/. */

import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  plugins: [react(), tailwindcss()],
  base: './',
  define: {
    'process.env.NODE_ENV': JSON.stringify('production')
  },
  build: {
    outDir: 'ui',
    emptyOutDir: false,
    target: 'es2020',
    lib: {
      entry: 'src/legale/main.jsx',
      formats: ['es'],
      fileName: () => 'legale.js',
      cssFileName: 'legale'
    }
  }
});
