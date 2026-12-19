# Sicurezza e privacy — T-63

## Superficie
Nessun nuovo endpoint, nessuna nuova richiesta di rete, nessun cambio a form, autenticazione, storage o dati personali. Le modifiche sono di interfaccia, accessibilità, contrasto, CSS e test.

## Verifiche
- Nessuna nuova raccolta o esposizione di dati: restano solo preferiti, viaggi e impostazioni in `localStorage` come prima.
- `inert` e focus trap sono solo lato DOM; nessun inserimento di HTML dinamico (React continua a rendere come testo).
- `testoSuColore` opera solo su colori esadecimali di linea già presenti in `data/linee-colori.json`.
- `qa-report/` dell'audit è rimasto non tracciato e non modificato.
- Deploy Worker D-01 (`/treni-stazione`) resta in attesa di autorizzazione del CEO: nessuna azione esterna eseguita.

Esito: nessun blocco di sicurezza.
