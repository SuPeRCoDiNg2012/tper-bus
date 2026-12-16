import * as React from 'react';
import { ChevronRight } from 'lucide-react';
import { Card } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Badge } from '../components/ui/badge';
import { Input } from '../components/ui/input';
import { Select } from '../components/ui/select';
import { Textarea } from '../components/ui/textarea';
import { SectionHeading, Nota, Esito, Campo, checkboxClass } from './ui.jsx';
import { cn } from '../lib/utils';
import { plurale, servizioNormalizzato, serviziNormalizzati, testoServizio } from './lib';

export function Servizi({
  servizi, setServizi, filtro, setFiltro, originale, origine, salvando, esito,
  onSalva, onRicarica, onAggiungi
}) {
  const modificati = originale !== null && JSON.stringify(serviziNormalizzati(servizi)) !== originale;
  const attivi = servizi.filter((servizio) => servizio.enabled === true).length;
  const corse = servizi.reduce((totale, servizio) => totale + (Array.isArray(servizio.runs) ? servizio.runs.length : 0), 0);
  const conteggio = servizi.length + ' ' + plurale(servizi.length, 'servizio', 'servizi') + ' · ' +
    attivi + ' ' + plurale(attivi, 'attivo', 'attivi') + ' · ' +
    corse + ' ' + plurale(corse, 'corsa', 'corse');

  const query = filtro.trim().toLowerCase();
  const visibili = servizi.filter((servizio) => !query || testoServizio(servizio).indexOf(query) !== -1).length;
  const notaRicerca = query
    ? (visibili ? visibili + ' di ' + servizi.length + ' servizi corrispondono alla ricerca.' : 'Nessun servizio corrisponde alla ricerca.')
    : '';

  const aggiornaCampo = (indice, campo, valore) => {
    setServizi((precedente) => precedente.map((servizio, i) => (i === indice ? { ...servizio, [campo]: valore } : servizio)));
  };

  const aggiornaCorsa = (indice, indiceCorsa, campo, valore) => {
    setServizi((precedente) => precedente.map((servizio, i) => {
      if (i !== indice) return servizio;
      const runs = (servizio.runs || []).map((corsa, j) => (j === indiceCorsa ? { ...corsa, [campo]: valore } : corsa));
      return { ...servizio, runs };
    }));
  };

  const aggiungiCorsa = (indice) => {
    setServizi((precedente) => precedente.map((servizio, i) => (
      i === indice
        ? { ...servizio, runs: [...(servizio.runs || []), { departure: '', arrivo: '', note: '' }] }
        : servizio
    )));
  };

  const rimuoviCorsa = (indice, indiceCorsa) => {
    setServizi((precedente) => precedente.map((servizio, i) => (
      i === indice
        ? { ...servizio, runs: (servizio.runs || []).filter((corsa, j) => j !== indiceCorsa) }
        : servizio
    )));
  };

  const rimuoviServizio = (indice) => {
    if (!window.confirm('Rimuovere questo servizio? Il salvataggio è definitivo.')) return;
    setServizi((precedente) => precedente.filter((servizio, i) => i !== indice));
  };

  return (
    <section>
      <SectionHeading
        occhiello="Servizi speciali"
        titolo="Servizi e corse simboliche"
        azione={
          <Button type="button" variant="secondary" size="sm" id="servizio-aggiungi" onClick={onAggiungi}>
            Aggiungi servizio
          </Button>
        }
      >
        <Nota>Il salvataggio crea una copia sul Worker. L'app la usa al posto del file incluso.</Nota>
      </SectionHeading>

      <Card className="p-5">
        <div className="strumenti-servizi flex flex-wrap items-center gap-2">
          <Input
            id="servizi-cerca"
            type="search"
            placeholder="Cerca per nome, ID o badge…"
            aria-label="Cerca servizi speciali"
            value={filtro}
            onChange={(evento) => setFiltro(evento.target.value)}
            className="h-9 max-w-xs flex-1"
          />
          <Badge id="servizi-conteggio" variant="neutro" className="min-h-8 px-2.5">{conteggio}</Badge>
          <Button type="button" variant="secondary" size="sm" id="servizi-ricarica" onClick={onRicarica}>
            Ricarica
          </Button>
        </div>
        <p id="servizi-origine" className="mt-2.5 text-[12.5px] text-muted-foreground">{origine}</p>
        <p id="servizi-cerca-nota" className="mt-1 text-[12.5px] text-muted-foreground">{notaRicerca}</p>

        <div id="servizi-lista" className="mt-3 space-y-3">
          {!servizi.length ? (
            <p className="text-[12.5px] text-muted-foreground">Nessun servizio. Aggiungine uno per iniziare.</p>
          ) : servizi.map((servizio, indice) => {
            const nascosto = !!query && testoServizio(servizio).indexOf(query) === -1;
            return (
              <details
                key={indice}
                className="servizio group rounded-xl border bg-card shadow-xs"
                data-indice={indice}
                hidden={nascosto}
              >
                <summary className="flex cursor-pointer list-none items-center gap-3 px-4 py-3 select-none [&::-webkit-details-marker]:hidden">
                  <ChevronRight className="size-4 shrink-0 text-muted-foreground transition-transform group-open:rotate-90" aria-hidden="true" />
                  <span
                    className="badge inline-grid size-7 shrink-0 place-items-center rounded-md text-xs font-bold text-white"
                    style={{ backgroundColor: servizio.color }}
                  >
                    {servizio.badge}
                  </span>
                  <span className="spazio min-w-0 flex-1 truncate text-sm font-medium">{servizio.name}</span>
                  {!servizio.enabled ? <span className="spento text-xs font-medium text-destructive">spento</span> : null}
                </summary>

                <div className="corpo space-y-3 border-t px-4 py-4">
                  <div className="grid grid-cols-2 items-end gap-3 sm:grid-cols-4">
                    <label className="flex min-h-10 items-center gap-2 text-sm font-medium">
                      <input
                        type="checkbox"
                        data-campo="enabled"
                        className={checkboxClass}
                        checked={servizio.enabled === true}
                        onChange={(evento) => aggiornaCampo(indice, 'enabled', evento.target.checked)}
                      />
                      Attivo
                    </label>
                    <Campo label="ID">
                      <Input
                        data-campo="id"
                        maxLength={32}
                        value={servizio.id}
                        onChange={(evento) => aggiornaCampo(indice, 'id', evento.target.value)}
                      />
                    </Campo>
                    <Campo label="Badge">
                      <Input
                        data-campo="badge"
                        maxLength={2}
                        value={servizio.badge}
                        onChange={(evento) => aggiornaCampo(indice, 'badge', evento.target.value)}
                      />
                    </Campo>
                    <Campo label="Colore">
                      <input
                        data-campo="color"
                        type="color"
                        value={servizio.color}
                        onChange={(evento) => aggiornaCampo(indice, 'color', evento.target.value)}
                        className="h-10 w-full cursor-pointer rounded-md border border-input bg-background p-1 shadow-xs"
                      />
                    </Campo>
                  </div>

                  <Campo label="Nome">
                    <Input
                      data-campo="name"
                      maxLength={60}
                      value={servizio.name}
                      onChange={(evento) => aggiornaCampo(indice, 'name', evento.target.value)}
                    />
                  </Campo>

                  <div className="grid gap-3 sm:grid-cols-2">
                    <Campo label="Dal (MM-GG)">
                      <Input
                        data-campo="from"
                        maxLength={5}
                        value={servizio.from}
                        onChange={(evento) => aggiornaCampo(indice, 'from', evento.target.value)}
                      />
                    </Campo>
                    <Campo label="Al (MM-GG)">
                      <Input
                        data-campo="to"
                        maxLength={5}
                        value={servizio.to}
                        onChange={(evento) => aggiornaCampo(indice, 'to', evento.target.value)}
                      />
                    </Campo>
                  </div>

                  <Campo label="Nota pubblica">
                    <Textarea
                      data-campo="note"
                      maxLength={220}
                      value={servizio.note}
                      onChange={(evento) => aggiornaCampo(indice, 'note', evento.target.value)}
                    />
                  </Campo>

                  <div className="grid gap-3 sm:grid-cols-3">
                    <Campo label="Destinazione">
                      <Input
                        data-campo="destination"
                        maxLength={80}
                        value={servizio.destination}
                        onChange={(evento) => aggiornaCampo(indice, 'destination', evento.target.value)}
                      />
                    </Campo>
                    <Campo label="Origine">
                      <Input
                        data-campo="origin"
                        maxLength={80}
                        value={servizio.origin}
                        onChange={(evento) => aggiornaCampo(indice, 'origin', evento.target.value)}
                      />
                    </Campo>
                    <Campo label="Fermata di origine">
                      <Input
                        data-campo="originStop"
                        maxLength={24}
                        value={servizio.originStop}
                        onChange={(evento) => aggiornaCampo(indice, 'originStop', evento.target.value)}
                      />
                    </Campo>
                  </div>

                  <Campo label="Parole chiave (separate da virgola)">
                    <Input
                      data-campo="keywords"
                      value={servizio.keywords}
                      onChange={(evento) => aggiornaCampo(indice, 'keywords', evento.target.value)}
                    />
                  </Campo>

                  <Campo label="Fermate: «all» oppure ID separati da virgola">
                    <Input
                      data-campo="stops"
                      value={servizio.stops}
                      onChange={(evento) => aggiornaCampo(indice, 'stops', evento.target.value)}
                    />
                  </Campo>

                  <details className="avanzate rounded-lg border bg-muted/30 px-3 py-2">
                    <summary className="cursor-pointer py-1 text-sm text-muted-foreground">
                      Fermata di destinazione (facoltativa)
                    </summary>
                    <div className="mt-2 space-y-3">
                      <div className="grid gap-3 sm:grid-cols-4">
                        <Campo label="ID fermata">
                          <Input
                            data-ds="id"
                            maxLength={32}
                            value={servizio.dsId}
                            onChange={(evento) => aggiornaCampo(indice, 'dsId', evento.target.value)}
                          />
                        </Campo>
                        <Campo label="Nome">
                          <Input
                            data-ds="nome"
                            maxLength={80}
                            value={servizio.dsNome}
                            onChange={(evento) => aggiornaCampo(indice, 'dsNome', evento.target.value)}
                          />
                        </Campo>
                        <Campo label="Tipo">
                          <Select
                            data-ds="tipo"
                            value={servizio.dsTipo}
                            onChange={(evento) => aggiornaCampo(indice, 'dsTipo', evento.target.value)}
                          >
                            <option value="bus">Bus</option>
                            <option value="treno">Treno</option>
                            <option value="entrambi">Entrambi</option>
                          </Select>
                        </Campo>
                        <Campo label="Zona">
                          <Input
                            data-ds="zona"
                            maxLength={8}
                            value={servizio.dsZona}
                            onChange={(evento) => aggiornaCampo(indice, 'dsZona', evento.target.value)}
                          />
                        </Campo>
                      </div>
                      <div className="grid gap-3 sm:grid-cols-3">
                        <Campo label="Latitudine">
                          <Input
                            data-ds="lat"
                            inputMode="decimal"
                            value={servizio.dsLat}
                            onChange={(evento) => aggiornaCampo(indice, 'dsLat', evento.target.value)}
                          />
                        </Campo>
                        <Campo label="Longitudine">
                          <Input
                            data-ds="lon"
                            inputMode="decimal"
                            value={servizio.dsLon}
                            onChange={(evento) => aggiornaCampo(indice, 'dsLon', evento.target.value)}
                          />
                        </Campo>
                        <Campo label="Indirizzo">
                          <Input
                            data-ds="indirizzo"
                            maxLength={120}
                            value={servizio.dsIndirizzo}
                            onChange={(evento) => aggiornaCampo(indice, 'dsIndirizzo', evento.target.value)}
                          />
                        </Campo>
                      </div>
                    </div>
                  </details>

                  <div className="corse rounded-lg border p-3">
                    <div className="flex items-center justify-between gap-2">
                      <b className="text-sm">Corse simboliche</b>
                      <Button
                        type="button"
                        variant="secondary"
                        size="sm"
                        data-aggiungi-corsa
                        onClick={() => aggiungiCorsa(indice)}
                      >
                        + Corsa
                      </Button>
                    </div>
                    <div data-corse className="space-y-3">
                      {(servizio.runs || []).map((corsa, indiceCorsa) => (
                        <div
                          key={indiceCorsa}
                          className={cn('corsa mt-3 space-y-2 rounded-lg border bg-card p-3')}
                          data-corsa={indiceCorsa}
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-xs font-medium text-muted-foreground">Corsa {indiceCorsa + 1}</span>
                            <Button
                              type="button"
                              variant="ghost"
                              size="sm"
                              className="text-destructive hover:bg-destructive/10 hover:text-destructive"
                              data-rimuovi-corsa
                              onClick={() => rimuoviCorsa(indice, indiceCorsa)}
                            >
                              Rimuovi
                            </Button>
                          </div>
                          <div className="grid gap-3 sm:grid-cols-2">
                            <Campo label="Partenza (MM-GGTHH:MM)">
                              <Input
                                data-corsa-campo="departure"
                                maxLength={11}
                                value={corsa.departure}
                                onChange={(evento) => aggiornaCorsa(indice, indiceCorsa, 'departure', evento.target.value)}
                              />
                            </Campo>
                            <Campo label="Arrivo (HH:MM)">
                              <Input
                                data-corsa-campo="arrivo"
                                maxLength={5}
                                value={corsa.arrivo}
                                onChange={(evento) => aggiornaCorsa(indice, indiceCorsa, 'arrivo', evento.target.value)}
                              />
                            </Campo>
                          </div>
                          <Campo label="Nota corsa">
                            <Input
                              data-corsa-campo="note"
                              maxLength={80}
                              value={corsa.note}
                              onChange={(evento) => aggiornaCorsa(indice, indiceCorsa, 'note', evento.target.value)}
                            />
                          </Campo>
                        </div>
                      ))}
                    </div>
                  </div>

                  <p>
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      className="text-destructive hover:bg-destructive/10 hover:text-destructive"
                      data-rimuovi-servizio
                      onClick={() => rimuoviServizio(indice)}
                    >
                      Rimuovi servizio
                    </Button>
                  </p>
                </div>
              </details>
            );
          })}
        </div>
      </Card>

      <div className="barra-salva sticky bottom-3 z-10 mt-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border bg-card px-4 py-3 shadow-md">
        <span id="servizi-modifiche" className={cn('text-sm', modificati ? 'modificato font-medium text-att' : 'text-muted-foreground')}>
          {modificati ? 'Ci sono modifiche da salvare' : 'Nessuna modifica da salvare'}
        </span>
        <span className="barra-salva-azioni flex flex-wrap items-center gap-2">
          <Button type="button" id="servizi-salva" disabled={salvando} onClick={onSalva}>
            Salva servizi
          </Button>
        </span>
      </div>
      <Esito id="servizi-esito" esito={esito} className="mt-2.5" />
    </section>
  );
}
