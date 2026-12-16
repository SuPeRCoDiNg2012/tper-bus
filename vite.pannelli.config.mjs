/* Build dei pannelli informativi dell'app (stato servizio, FAQ, dati):
 * produce ui/pannelli.js e ui/pannelli.css senza cancellare gli altri bundle.
 * index.html li carica dalla root come fa con il resto dei moduli. */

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
    rollupOptions: { output: { inlineDynamicImports: true } },
    target: 'es2020',
    lib: {
      entry: 'src/pannelli/main.jsx',
      formats: ['es'],
      fileName: () => 'pannelli.js',
      cssFileName: 'pannelli'
    }
  }
});
