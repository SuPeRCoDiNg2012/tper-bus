/* Build della pagina changelog: produce ui/changelog.js e ui/changelog.css
 * senza cancellare i bundle admin e legale già in ui/. I dati arrivano da
 * src/changelog/dati.json, rigenerato da `npm run changelog`. */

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
      entry: 'src/changelog/main.jsx',
      formats: ['es'],
      fileName: () => 'changelog.js',
      cssFileName: 'changelog'
    }
  }
});
