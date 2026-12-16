/* Build del centro di controllo (admin): Vite + React + Tailwind v4 in
 * modalità libreria. I file generati in ui/ (admin.js, admin.css) si
 * committano: GitHub Pages e Vercel servono la root così com'è, senza build.
 * Il resto dell'app legacy resta fuori da questa build. */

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
    emptyOutDir: true,
    rollupOptions: { output: { inlineDynamicImports: true } },
    target: 'es2020',
    lib: {
      entry: 'src/admin/main.jsx',
      formats: ['es'],
      fileName: () => 'admin.js',
      cssFileName: 'admin'
    }
  }
});
