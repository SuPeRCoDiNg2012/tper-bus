import * as React from 'react';
import dati from './dati.json';

const CHIAVE_LINGUA = 'tperzc_lingua_v1';
const REPO = 'SuPeRCoDiNg2012/tper-bus';
const TITOLO = 'Changelog — Muovi Bologna';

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

const linkPiede = 'inline-flex min-h-8 items-center font-medium text-muted-foreground no-underline hover:text-foreground hover:underline';

function PiedePagina({ en }) {
  return (
    <footer className={`${en ? 'en' : 'it'} mt-8 flex flex-wrap gap-x-4 gap-y-2.5 border-t pt-4 text-[13px] text-muted-foreground`}>
      <a href="./" className={linkPiede}>App</a>
      <a href="privacy.html" className={linkPiede}>Privacy</a>
      <a href="termini.html" className={linkPiede}>{en ? 'Terms' : 'Termini'}</a>
      <a href="cookie.html" className={linkPiede}>Cookie</a>
      <a href="note-legali.html" className={linkPiede}>{en ? 'Legal notes' : 'Note legali'}</a>
    </footer>
  );
}

export default function Changelog() {
  const [lingua, setLingua] = React.useState(linguaIniziale);
  const en = lingua === 'en';

  React.useEffect(() => {
    const radice = document.documentElement;
    radice.setAttribute('data-lang', lingua);
    radice.lang = lingua;
    document.title = TITOLO;
  }, [lingua]);

  function cambiaLingua(evento, nuova) {
    evento.preventDefault();
    try { localStorage.setItem(CHIAVE_LINGUA, nuova); } catch (errore) { /* storage negato */ }
    setLingua(nuova);
  }

  const nota = en
    ? `All changes from the start: ${dati.totale} commits from ${dati.intervallo}, one per item. The short code next to each item opens the commit on GitHub. This is the history of the code, not a summary written later: the items are the commit messages, in Italian or English as they were written.`
    : `Tutte le modifiche dall'inizio: ${dati.totale} commit dal ${dati.intervallo}, uno per voce. La sigla accanto apre il commit su GitHub. È la storia del codice, non un riassunto scritto dopo: le voci sono i messaggi dei commit.`;

  return (
    <div className={en ? 'en' : 'it'}>
      <header className="flex flex-wrap items-center gap-x-3 gap-y-1.5 border-b bg-card px-5 py-[18px] max-[480px]:px-4 max-[480px]:py-3.5">
        <a
          href="./"
          className="-ml-2.5 inline-flex min-h-9 items-center rounded-md px-2.5 text-[13px] font-medium text-muted-foreground no-underline hover:bg-accent hover:text-foreground"
        >
          {en ? '\u2190 Back to the app' : '\u2190 Torna all\'app'}
        </a>
        <h1 className="mt-1 flex-[1_1_100%] text-2xl font-[650] leading-tight tracking-[-0.02em] max-[480px]:text-[21px]">
          Changelog
        </h1>
        <Linguaggio
          href={en ? 'it' : 'en'}
          onClick={(evento) => cambiaLingua(evento, en ? 'it' : 'en')}
        >
          {en ? 'Italiano' : 'English'}
        </Linguaggio>
      </header>
      <main className="mx-auto mt-0 max-w-[680px] px-5 pb-11 pt-6 max-[480px]:px-4 max-[480px]:pb-9 max-[480px]:pt-5">
        <p className={`nota ${en ? 'en' : 'it'} my-3 rounded-[10px] border bg-muted px-3.5 py-3 text-sm leading-[1.55] text-muted-foreground`}>
          {nota}
        </p>
        {dati.giorni.map((giorno) => (
          <section key={giorno.titolo} className="mt-[22px]">
            <h2 className="mb-0.5 mt-7 text-[16px] font-semibold leading-tight tracking-[-0.01em]">
              {giorno.titolo}
            </h2>
            <ul className="voci m-0 list-none p-0">
              {giorno.voci.map((voce) => (
                <li
                  key={voce.hash}
                  className="border-b border-border py-[7px] text-[15px] last:border-b-0"
                >
                  {voce.testo}
                  {' '}
                  <a
                    className="commit ml-1.5 whitespace-nowrap font-mono text-[12px] text-muted-foreground no-underline hover:text-rosso hover:underline"
                    href={`https://github.com/${REPO}/commit/${voce.hash}`}
                    target="_blank"
                    rel="noopener"
                  >
                    {voce.hash}
                  </a>
                </li>
              ))}
            </ul>
          </section>
        ))}
        <PiedePagina en={en} />
      </main>
    </div>
  );
}
