import * as React from 'react';

export function H2({ children }) {
  return (
    <h2 className="mt-7 mb-2 text-[16px] font-semibold leading-tight tracking-[-0.01em]">
      {children}
    </h2>
  );
}

export function H3({ children }) {
  return <h3 className="mt-[18px] mb-1 text-[14px] font-semibold">{children}</h3>;
}

export function P({ children }) {
  return <p className="my-2 text-[15px]">{children}</p>;
}

export function Nota({ children }) {
  return (
    <p className="nota my-3 rounded-[10px] border bg-muted px-3.5 py-3 text-sm leading-[1.55] text-muted-foreground">
      {children}
    </p>
  );
}

export function Lista({ children }) {
  return <ul className="my-2 list-disc pl-5 text-[15px]">{children}</ul>;
}

export function Codice({ children }) {
  return (
    <code className="rounded-[6px] bg-muted px-[5px] py-0.5 font-mono text-[13px] text-foreground">
      {children}
    </code>
  );
}

export function Fuori({ href, children }) {
  return (
    <a href={href} target="_blank" rel="noopener" className="text-rosso underline decoration-rosso/45 underline-offset-[3px] hover:decoration-rosso">
      {children}
    </a>
  );
}

export function Interno({ href, children }) {
  return (
    <a href={href} className="text-rosso underline decoration-rosso/45 underline-offset-[3px] hover:decoration-rosso">
      {children}
    </a>
  );
}

const cella = 'border-b border-border px-3 py-2.5 text-left align-top';
const th = 'border-b border-border bg-muted px-3 py-2.5 text-left align-top text-[13px] font-semibold text-muted-foreground';

export function Tabella({ intestazioni, righe }) {
  return (
    <div className="my-3 overflow-x-auto rounded-[10px] border bg-card">
      <table className="w-full border-collapse text-left text-sm">
        <thead>
          <tr>
            {intestazioni.map((testo) => (
              <th key={testo} className={th}>{testo}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {righe.map((riga, indice) => {
            if (riga && riga.sezione) {
              return (
                <tr key={indice} className="[&:last-child>td]:border-b-0">
                  <td colSpan={intestazioni.length} className={cella}><b>{riga.sezione}</b></td>
                </tr>
              );
            }
            return (
              <tr key={indice} className="[&:last-child>td]:border-b-0">
                {riga.map((cellaContenuto, colonna) => (
                  <td key={colonna} className={cella}>{cellaContenuto}</td>
                ))}
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
