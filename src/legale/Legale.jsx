import * as React from 'react';
import { Privacy } from './pagine/Privacy.jsx';
import { Termini } from './pagine/Termini.jsx';
import { Cookie } from './pagine/Cookie.jsx';
import { NoteLegali } from './pagine/NoteLegali.jsx';

const CHIAVE_LINGUA = 'tperzc_lingua_v1';

const TITOLI = {
  privacy: { it: 'Privacy — Muovi Bologna', en: 'Privacy — Muovi Bologna' },
  termini: { it: 'Termini e condizioni — Muovi Bologna', en: 'Terms and conditions — Muovi Bologna' },
  cookie: { it: 'Cookie — Muovi Bologna', en: 'Cookie policy — Muovi Bologna' },
  'note-legali': { it: 'Note legali — Muovi Bologna', en: 'Legal notes — Muovi Bologna' }
};

const TITOLI_H1 = {
  privacy: { it: 'Informativa privacy', en: 'Privacy policy' },
  termini: { it: "Termini e condizioni d'uso", en: 'Terms and conditions of use' },
  cookie: { it: 'Cookie policy', en: 'Cookie policy' },
  'note-legali': { it: 'Note legali', en: 'Legal notes' }
};

const PAGINE = {
  privacy: Privacy,
  termini: Termini,
  cookie: Cookie,
  'note-legali': NoteLegali
};

function linguaIniziale() {
  try {
    const salvata = localStorage.getItem(CHIAVE_LINGUA);
    if (salvata === 'en' || salvata === 'it') return salvata;
  } catch (errore) { /* storage negato */ }
  return /^en\b/i.test(navigator.language || '') ? 'en' : 'it';
}

function Linguaggio({ href, onClick, children }) {
  return (
    <span className="ml-auto text-[13px]">
      <a
        href="#"
        data-lang-switch={href}
        onClick={onClick}
        className="inline-flex min-h-9 items-center rounded-md border bg-background px-2.5 font-medium text-foreground no-underline hover:bg-accent"
      >
        {children}
      </a>
    </span>
  );
}

function PiedePagina({ lingua, pagina }) {
  const en = lingua === 'en';
  const voci = {
    privacy: [
      ['termini.html', en ? 'Terms' : 'Termini'],
      ['cookie.html', 'Cookie'],
      ['note-legali.html', en ? 'Legal notes' : 'Note legali']
    ],
    termini: [
      ['privacy.html', 'Privacy'],
      ['cookie.html', 'Cookie'],
      ['note-legali.html', en ? 'Legal notes' : 'Note legali']
    ],
    cookie: [
      ['privacy.html', 'Privacy'],
      ['termini.html', en ? 'Terms' : 'Termini'],
      ['note-legali.html', en ? 'Legal notes' : 'Note legali']
    ],
    'note-legali': [
      ['privacy.html', 'Privacy'],
      ['termini.html', en ? 'Terms' : 'Termini'],
      ['cookie.html', 'Cookie']
    ]
  };
  const date = {
    privacy: en ? 'Last updated: 10 December 2026' : 'Ultimo aggiornamento: 10 dicembre 2026',
    termini: en ? 'Last updated: 26 November 2026' : 'Ultimo aggiornamento: 26 novembre 2026',
    cookie: en ? 'Last updated: 10 December 2026' : 'Ultimo aggiornamento: 10 dicembre 2026',
    'note-legali': en ? 'Last updated: 26 November 2026' : 'Ultimo aggiornamento: 26 novembre 2026'
  };
  const link = 'inline-flex min-h-8 items-center font-medium text-muted-foreground no-underline hover:text-foreground hover:underline';
  return (
    <footer className="mt-8 flex flex-wrap gap-x-4 gap-y-2.5 border-t pt-4 text-[13px] text-muted-foreground">
      <a href="./" className={link}>App</a>
      {voci[pagina].map(([indirizzo, testo]) => (
        <a key={indirizzo} href={indirizzo} className={link}>{testo}</a>
      ))}
      <span className="basis-full">{date[pagina]}</span>
    </footer>
  );
}

export default function Legale({ pagina }) {
  const nomePagina = PAGINE[pagina] ? pagina : 'privacy';
  const [lingua, setLingua] = React.useState(linguaIniziale);
  const en = lingua === 'en';
  const Contenuto = PAGINE[nomePagina];

  React.useEffect(() => {
    const radice = document.documentElement;
    radice.setAttribute('data-lang', lingua);
    radice.lang = lingua;
    document.title = TITOLI[nomePagina][lingua];
  }, [lingua, nomePagina]);

  function cambiaLingua(evento, nuova) {
    evento.preventDefault();
    try { localStorage.setItem(CHIAVE_LINGUA, nuova); } catch (errore) { /* storage negato */ }
    setLingua(nuova);
  }

  return (
    <div className={en ? 'en' : 'it'}>
      <header className="flex flex-wrap items-center gap-x-3 gap-y-1.5 border-b bg-card px-5 py-[18px] max-[480px]:px-4 max-[480px]:py-3.5">
        <a
          href="./"
          className="-ml-2.5 inline-flex min-h-9 items-center rounded-md px-2.5 text-[13px] font-medium text-muted-foreground no-underline hover:bg-accent hover:text-foreground"
        >
          {en ? '\u2190 Back to app' : "\u2190 Torna all'app"}
        </a>
        <h1 className="mt-1 flex-[1_1_100%] text-2xl font-[650] leading-tight tracking-[-0.02em] max-[480px]:text-[21px]">
          {TITOLI_H1[nomePagina][lingua]}
        </h1>
        <Linguaggio
          href={en ? 'it' : 'en'}
          onClick={(evento) => cambiaLingua(evento, en ? 'it' : 'en')}
        >
          {en ? 'Italiano' : 'English'}
        </Linguaggio>
      </header>
      <main className="mx-auto mt-0 max-w-[680px] px-5 pb-11 pt-6 max-[480px]:px-4 max-[480px]:pb-9 max-[480px]:pt-5">
        <Contenuto en={en} />
        <PiedePagina lingua={lingua} pagina={nomePagina} />
      </main>
    </div>
  );
}
