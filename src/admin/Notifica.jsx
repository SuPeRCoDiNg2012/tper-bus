import * as React from 'react';
import { Card } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Badge } from '../components/ui/badge';
import { Input } from '../components/ui/input';
import { Textarea } from '../components/ui/textarea';
import { SectionHeading, Nota, Esito, Campo, StoricoLista } from './ui.jsx';
import { numero } from './lib';

export function Notifica({ notifica, setNotifica, quadro, notifiche, esito, inviando, onInvia, onAggiorna, onSvuota }) {
  const vapid = quadro ? !!(quadro.sistema && quadro.sistema.vapid) : true;
  const destinatari = quadro ? numero(quadro.push && quadro.push.iscritti) : null;

  const titolo = notifica.titolo.trim();
  const testo = notifica.testo.trim();
  const linea = notifica.linea.trim();
  const fermata = notifica.fermata.trim();
  const meta = [];
  if (linea) meta.push('Linea ' + linea);
  if (fermata) meta.push('Fermata ' + fermata);
  const metaTesto = (meta.length ? meta.join(' · ') + ' · ' : '') + 'Muovi Bologna · adesso';

  const cambia = (campo, valore) => {
    setNotifica((precedente) => ({ ...precedente, [campo]: valore }));
  };

  return (
    <section>
      <SectionHeading
        occhiello="Notifica a tutti"
        titolo="Invia un messaggio ai telefoni"
        azione={
          <Badge id="notifica-destinatari" variant="soft">
            {destinatari == null ? 'Destinatari: –' : 'Destinatari: ' + destinatari}
          </Badge>
        }
      >
        <Nota>Il testo arriva a ogni telefono iscritto, anche ad app chiusa. Parte subito: non si può annullare.</Nota>
      </SectionHeading>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card className="p-5">
          <h3 className="text-sm font-semibold">Componi il messaggio</h3>
          <form id="form-notifica" className="mt-3 space-y-3" onSubmit={onInvia}>
            <Campo
              label="Titolo"
              extra={<span id="notifica-titolo-conteggio" className="text-xs font-normal tabular-nums text-muted-foreground">{notifica.titolo.length}/120</span>}
            >
              <Input
                id="notifica-titolo"
                maxLength={120}
                required
                value={notifica.titolo}
                onChange={(evento) => cambia('titolo', evento.target.value)}
              />
            </Campo>
            <Campo
              label="Testo"
              extra={<span id="notifica-testo-conteggio" className="text-xs font-normal tabular-nums text-muted-foreground">{notifica.testo.length}/220</span>}
            >
              <Textarea
                id="notifica-testo"
                maxLength={220}
                value={notifica.testo}
                onChange={(evento) => cambia('testo', evento.target.value)}
              />
            </Campo>
            <div className="grid gap-3 sm:grid-cols-2">
              <Campo label="Fermata (facoltativa)">
                <Input
                  id="notifica-fermata"
                  maxLength={24}
                  placeholder="es. 100"
                  value={notifica.fermata}
                  onChange={(evento) => cambia('fermata', evento.target.value)}
                />
              </Campo>
              <Campo label="Linea (facoltativa)">
                <Input
                  id="notifica-linea"
                  maxLength={8}
                  placeholder="es. 25"
                  value={notifica.linea}
                  onChange={(evento) => cambia('linea', evento.target.value)}
                />
              </Campo>
            </div>
            <p className="pt-1">
              <Button type="submit" id="notifica-invia" disabled={!vapid || inviando}>
                Invia a tutti
              </Button>
            </p>
          </form>
          <Esito id="notifica-esito" esito={esito} className="mt-2" />
        </Card>

        <Card className="p-5">
          <h3 className="text-sm font-semibold">Anteprima sul telefono</h3>
          <div className="anteprima-push mt-3 flex gap-3 rounded-xl border bg-muted p-3.5">
            <div className="push-icona grid size-10 shrink-0 place-items-center rounded-lg bg-primary text-sm font-bold text-primary-foreground">
              MB
            </div>
            <div className="min-w-0">
              <b id="notifica-anteprima-titolo" className="block text-sm font-semibold">
                {titolo || 'Titolo della notifica'}
              </b>
              <p id="notifica-anteprima-testo" className="text-sm text-muted-foreground">
                {testo || 'Qui compare il testo del messaggio.'}
              </p>
              <span id="notifica-anteprima-meta" className="meta text-xs text-muted-foreground">
                {metaTesto}
              </span>
            </div>
          </div>
          <Nota>L'anteprima non viene inviata. Il messaggio reale parte solo con «Invia a tutti».</Nota>
          <p
            id="notifica-avviso"
            hidden={vapid}
            className="avviso mt-3 rounded-xl border border-att-bordo bg-att-sfondo px-3 py-2 text-sm text-att"
          >
            {vapid ? '' : 'Le notifiche push non sono configurate: manca la chiave VAPID nel Worker. L\'invio non può partire.'}
          </p>
        </Card>
      </div>

      <Card className="mt-4 p-5">
        <div className="testa-sezione flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-sm font-semibold">Storico invii</h3>
          <span className="flex flex-wrap items-center gap-2">
            <Button type="button" variant="secondary" size="sm" id="storico-aggiorna" onClick={onAggiorna}>
              Aggiorna
            </Button>
            <Button type="button" variant="secondary" size="sm" id="storico-svuota" onClick={onSvuota}>
              Vuota
            </Button>
          </span>
        </div>
        <div id="notifiche-storico" className="storico mt-3">
          <StoricoLista elenco={notifiche} />
        </div>
      </Card>
    </section>
  );
}
