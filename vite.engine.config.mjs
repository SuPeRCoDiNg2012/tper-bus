/* Build del motore dell'app: i moduli ESM e app.js in un unico app.min.js
 * classico (IIFE), caricato con defer da index.html come prima. */

import { defineConfig } from 'vite';

/* Il set icone (icone.js) è già dentro ui/app.js, che index.html esegue prima
 * di app.min.js e lo espone in window.Icone. Nel bundle del motore l'import di
 * icone.js diventa un rimando a quell'oggetto: stesso comportamento, senza una
 * seconda copia dei percorsi SVG nel JavaScript di avvio. */
const iconeCondivise = {
  name: 'icone-condivise',
  enforce: 'pre',
  resolveId(sorgente) {
    if (sorgente === './icone.js') return '\0icone-condivise';
    return null;
  },
  load(id) {
    if (id === '\0icone-condivise') return 'export default window.Icone;';
    return null;
  }
};

export default defineConfig({
  base: './',
  publicDir: false,
  plugins: [iconeCondivise],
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
