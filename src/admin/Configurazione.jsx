import * as React from 'react';
import { Card } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Badge } from '../components/ui/badge';
import { Input } from '../components/ui/input';
import { Select } from '../components/ui/select';
import { Textarea } from '../components/ui/textarea';
import { SectionHeading, Nota, Esito, Campo, checkboxClass } from './ui.jsx';
import { cn } from '../lib/utils';
import { FUNZIONI, normalizzaConfig, ETICHETTE_BANNER } from './lib';

export function Configurazione({ config, setConfig, modificata, salvando, esito, onSalva, onAnnulla }) {
  const norm = normalizzaConfig(config);
  const banner = norm.banner;

  const aggiorna = (sezione, campo, valore) => {
    setConfig((precedente) => ({
      ...precedente,
      [sezione]: { ...precedente[sezione], [campo]: valore }
    }));
  };

  const aggiornaFunzione = (chiave, valore) => {
    setConfig((precedente) => ({
      ...precedente,
      funzioni: { ...precedente.funzioni, [chiave]: valore }
    }));
  };

  const linkValido = banner.attivo && /^https?:\/\//i.test(banner.link);
  const anteprimaEtichetta = banner.attivo
    ? (banner.etichetta || ETICHETTE_BANNER[banner.tipo] || 'Informazione')
    : 'Messaggio non attivo';
  const anteprimaTesto = banner.attivo
    ? (banner.testo || 'Scrivi il testo del messaggio.')
    : 'Il messaggio non è attivo.';

  return (
    <section>
      <SectionHeading
        occhiello="Configurazione"
        titolo="Messaggi e funzioni dell'app"
        azione={
          <Badge id="config-modifiche" variant={modificata ? 'soft-attenzione' : 'soft'}>
            {modificata ? 'Modifiche non salvate' : 'Nessuna modifica'}
          </Badge>
        }
      >
        <Nota>Le modifiche valgono alla prossima apertura dell'app. Le preferenze già salvate sul telefono non cambiano.</Nota>
      </SectionHeading>

      <div className="grid gap-4 lg:grid-cols-2">
        <div className="space-y-4">
          <Card className="space-y-3 p-5">
            <h3 className="text-sm font-semibold">Messaggio globale</h3>
            <Nota className="mt-0">Compare in cima al pannello dell'app, sopra i percorsi.</Nota>
            <label className="flex min-h-8 items-center gap-2 text-sm font-medium">
              <input
                type="checkbox"
                id="config-banner-attivo"
                className={checkboxClass}
                checked={config.banner.attivo === true}
                onChange={(evento) => aggiorna('banner', 'attivo', evento.target.checked)}
              />
              Mostra il messaggio
            </label>
            <Campo
              label="Testo"
              extra={<span id="config-banner-conteggio" className="text-xs font-normal tabular-nums text-muted-foreground">{config.banner.testo.length}/180</span>}
            >
              <Input
                id="config-banner-testo"
                maxLength={180}
                placeholder="es. Domenica 14 dicembre la linea 20 devia per la maratona."
                value={config.banner.testo}
                onChange={(evento) => aggiorna('banner', 'testo', evento.target.value)}
              />
            </Campo>
            <div className="grid gap-3 sm:grid-cols-2">
              <Campo label="Tipo">
                <Select
                  id="config-banner-tipo"
                  value={config.banner.tipo}
                  onChange={(evento) => aggiorna('banner', 'tipo', evento.target.value)}
                >
                  <option value="info">Informazione</option>
                  <option value="avviso">Avviso</option>
                  <option value="urgente">Urgente</option>
                </Select>
              </Campo>
              <Campo label="Etichetta (facoltativa)">
                <Input
                  id="config-banner-etichetta"
                  maxLength={30}
                  placeholder="es. Servizio"
                  value={config.banner.etichetta}
                  onChange={(evento) => aggiorna('banner', 'etichetta', evento.target.value)}
                />
              </Campo>
            </div>
            <Campo label="Link https (facoltativo)">
              <Input
                id="config-banner-link"
                type="url"
                maxLength={300}
                placeholder="https://www.tper.it/..."
                value={config.banner.link}
                onChange={(evento) => aggiorna('banner', 'link', evento.target.value)}
              />
            </Campo>
          </Card>

          <Card className="space-y-3 p-5">
            <h3 className="text-sm font-semibold">Manutenzione</h3>
            <Nota className="mt-0">Un avviso persistente. Non blocca l'app: chi ha già un percorso aperto può continuare a leggerlo.</Nota>
            <label className="flex min-h-8 items-center gap-2 text-sm font-medium">
              <input
                type="checkbox"
                id="config-manutenzione-attiva"
                className={checkboxClass}
                checked={config.manutenzione.attiva === true}
                onChange={(evento) => aggiorna('manutenzione', 'attiva', evento.target.checked)}
              />
              Mostra l'avviso di manutenzione
            </label>
            <Campo
              label="Testo"
              extra={<span id="config-manutenzione-conteggio" className="text-xs font-normal tabular-nums text-muted-foreground">{config.manutenzione.testo.length}/220</span>}
            >
              <Textarea
                id="config-manutenzione-testo"
                maxLength={220}
                placeholder="es. Aggiornamento dei dati in corso. Riprova tra poco."
                value={config.manutenzione.testo}
                onChange={(evento) => aggiorna('manutenzione', 'testo', evento.target.value)}
              />
            </Campo>
            <Campo label="Fino a (facoltativo)">
              <Input
                id="config-manutenzione-fino"
                maxLength={40}
                placeholder="es. oggi alle 18:00"
                value={config.manutenzione.finoA}
                onChange={(evento) => aggiorna('manutenzione', 'finoA', evento.target.value)}
              />
            </Campo>
          </Card>
        </div>

        <div className="space-y-4">
          <Card className="space-y-3 p-5">
            <h3 className="text-sm font-semibold">Anteprima nell'app</h3>
            <div
              id="config-anteprima"
              className={cn(
                'anteprima-banner rounded-xl border px-4 py-3',
                banner.tipo === 'avviso'
                  ? 'avviso border-att-bordo bg-att-sfondo text-att'
                  : banner.tipo === 'urgente'
                    ? 'urgente border-err-bordo bg-err-sfondo text-err'
                    : 'border-info-bordo bg-info-sfondo text-info'
              )}
            >
              <span id="config-anteprima-etichetta" className="anteprima-etichetta block text-[11px] font-semibold uppercase tracking-wide opacity-80">
                {anteprimaEtichetta}
              </span>
              <span
                id="config-anteprima-testo"
                className={cn('block text-sm font-medium', (!banner.attivo || !banner.testo) && 'anteprima-vuota text-muted-foreground italic')}
              >
                {anteprimaTesto}
              </span>
              <a
                id="config-anteprima-link"
                href={linkValido ? banner.link : '#'}
                target="_blank"
                rel="noopener"
                hidden={!linkValido}
                className="mt-1 inline-block text-xs font-medium underline"
              >
                Leggi il messaggio ↗
              </a>
            </div>
            <Nota>È solo un'anteprima: il messaggio compare nella posizione stabilita dall'app.</Nota>
          </Card>

          <Card className="space-y-3 p-5">
            <h3 className="text-sm font-semibold">Funzioni accese</h3>
            <Nota className="mt-0">Spegnere una funzione la nasconde nell'app. I dati restano sul telefono e tornano quando la riaccendi.</Nota>
            <div className="griglia-interruttori grid gap-x-4 gap-y-1 sm:grid-cols-2">
              {FUNZIONI.map(([chiave, etichetta]) => (
                <label key={chiave} className="flex min-h-8 items-center gap-2 text-sm font-medium">
                  <input
                    type="checkbox"
                    data-config-funzione={chiave}
                    className={checkboxClass}
                    checked={config.funzioni[chiave] !== false}
                    onChange={(evento) => aggiornaFunzione(chiave, evento.target.checked)}
                  />
                  {etichetta}
                </label>
              ))}
            </div>
          </Card>
        </div>
      </div>

      <Card className="mt-4 space-y-3 p-5">
        <h3 className="text-sm font-semibold">Valori predefiniti per i nuovi utenti</h3>
        <Nota className="mt-0">Valgono solo se la persona non ha ancora scelto. Le preferenze già salvate non cambiano.</Nota>
        <div className="grid gap-3 sm:grid-cols-3">
          <Campo label="Tema">
            <Select
              id="config-predefinito-tema"
              value={config.predefiniti.tema}
              onChange={(evento) => aggiorna('predefiniti', 'tema', evento.target.value)}
            >
              <option value="auto">Segui il sistema</option>
              <option value="chiaro">Chiaro</option>
              <option value="scuro">Scuro</option>
            </Select>
          </Campo>
          <Campo label="Dimensione testo">
            <Select
              id="config-predefinito-testo"
              value={config.predefiniti.testo}
              onChange={(evento) => aggiorna('predefiniti', 'testo', evento.target.value)}
            >
              <option value="normale">Normale</option>
              <option value="grande">Grande</option>
              <option value="molto-grande">Molto grande</option>
            </Select>
          </Campo>
          <Campo label="Contrasto">
            <Select
              id="config-predefinito-contrasto"
              value={config.predefiniti.contrasto}
              onChange={(evento) => aggiorna('predefiniti', 'contrasto', evento.target.value)}
            >
              <option value="auto">Segui il sistema</option>
              <option value="normale">Normale</option>
              <option value="alto">Alto</option>
            </Select>
          </Campo>
        </div>
      </Card>

      <div className="barra-salva sticky bottom-3 z-10 mt-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border bg-card px-4 py-3 shadow-md">
        <span
          id="config-stato-modifiche"
          className={cn('text-sm', modificata ? 'modificato font-medium text-att' : 'text-muted-foreground')}
        >
          {modificata ? 'Ci sono modifiche da salvare' : 'Nessuna modifica da salvare'}
        </span>
        <span className="flex flex-wrap items-center gap-2">
          <Button type="button" variant="secondary" id="config-annulla" onClick={onAnnulla}>
            Annulla
          </Button>
          <Button type="button" id="config-salva" disabled={salvando} onClick={onSalva}>
            Salva configurazione
          </Button>
        </span>
      </div>
      <Esito id="config-esito" esito={esito} className="mt-2.5" />
    </section>
  );
}
