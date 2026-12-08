'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const M = require('../migliorie');

test('la sessione del viaggio è stabile e leggibile', () => {
  const id = M.nuovoIdSessione(1700000000000, () => 'abc123');
  assert.match(id, /^v[0-9a-z]+-abc123$/);
  const evento = M.eventoDaPayload({
    evento: 'guardia-cancellazione-2026-12-08-25-0900',
    sessione: id,
    tipo: 'guardia-cancellazione',
    titolo: 'Corsa cancellata',
    corpo: 'La 25 non parte.',
    linea: '25',
    indice: 0
  });
  assert.equal(evento.evento, 'guardia-cancellazione-2026-12-08-25-0900');
  assert.equal(evento.sessione, id);
  assert.equal(evento.indice, 0);
  assert.equal(M.eventoDellaSessione(evento, { sessione: id }).valido, true);
  assert.equal(M.eventoDellaSessione(evento, { sessione: 'altra' }).motivo, 'sessione-diversa');
});

test('evento e sessione sopravvivono al giro query URL', () => {
  const evento = {
    evento: 'guardia-cambio-x', sessione: 'v1-abc', tipo: 'guardia-cambio',
    titolo: 'Cambio a rischio', testo: 'La 25 è in ritardo.', linea: '25',
    prossimaLinea: '27', fermata: '10002', indice: 2
  };
  const query = M.parametriEvento(evento).toString();
  const riletto = M.eventoDaQuery('?' + query);
  assert.equal(riletto.evento, evento.evento);
  assert.equal(riletto.sessione, 'v1-abc');
  assert.equal(riletto.prossimaLinea, '27');
  assert.equal(riletto.indice, 2);
  assert.equal(riletto.testo, 'La 25 è in ritardo.');
  assert.equal(M.eventoDaQuery('?fermata=100'), null);
});

test('il feedback conta mostrati, corretti ed errati una volta per evento', () => {
  let stato = M.feedbackVuoto();
  stato = M.registraFeedback(stato, 'cancellata', 'mostrato', 'e1', 1000);
  stato = M.registraFeedback(stato, 'cancellata', 'mostrato', 'e1', 1100);
  assert.equal(stato.mostrati, 1);
  stato = M.registraFeedback(stato, 'cancellata', 'confermato', 'e1', 1200);
  stato = M.registraFeedback(stato, 'cancellata', 'corretto', 'e1', 1300);
  stato = M.registraFeedback(stato, 'ritardo', 'errato', 'e2', 1400);
  const riepilogo = M.riepilogoFeedback(stato);
  assert.equal(riepilogo.mostrati, 1);
  assert.equal(riepilogo.corretti, 1);
  assert.equal(riepilogo.errati, 1);
  assert.match(riepilogo.testo, /1 corretti/);
});

test('il silenzio degli avvisi scade da solo', () => {
  let stato = M.silenzia(M.feedbackVuoto(), 15, 1000);
  assert.equal(M.silenzioAttivo(stato, 1000 + 14 * 60000), true);
  assert.equal(M.silenzioAttivo(stato, 1000 + 16 * 60000), false);
  assert.equal(M.normalizzaFeedback(stato).silenzioFino, 1000 + 15 * 60000);
});

test('il riepilogo settimanale usa solo gli ultimi sette giorni e le linee scelte', () => {
  const adesso = new Date(2026, 11, 8, 12, 0, 0).getTime();
  const giorno = 24 * 3600 * 1000;
  const osservazioni = [
    { linea: '25', ritardo: 0, ts: adesso - giorno },
    { linea: '25', ritardo: 240, ts: adesso - 2 * giorno },
    { linea: '27', ritardo: 360, ts: adesso - 3 * giorno },
    { linea: '25', ritardo: 600, ts: adesso - 20 * giorno }
  ];
  const solo25 = M.riepilogoSettimana(osservazioni, ['25'], adesso);
  assert.equal(solo25.n, 2);
  assert.equal(solo25.inOrario, 1);
  assert.equal(solo25.ritardi, 1);
  assert.equal(solo25.mediana, 120);
  assert.deepEqual(solo25.perLinea.map((v) => v.linea), ['25']);
  const tutte = M.riepilogoSettimana(osservazioni, [], adesso);
  assert.equal(tutte.n, 3);
  assert.equal(tutte.mediana, 240);
});

test('un evento di interruzione non passa se non è verificato o è di bassa gravità', () => {
  const oggi = '2026-12-08';
  const avvisi = [
    { id: 'a', titolo: 'Linea 25 sospesa', testo: 'Tratto chiuso', gravita: 'alta', verificato: true, validFrom: '2026-12-01T08:00:00', validTo: '2026-12-10T20:00:00', linee: ['25'], url: 'javascript:alert(1)' },
    { id: 'b', titolo: 'Linea 27 sospesa', testo: 'Tratto chiuso', gravita: 'alta', verificato: false },
    { id: 'c', titolo: 'Linea 30 deviata', testo: 'Deviazione', gravita: 'media', verificato: true }
  ];
  const elenco = M.interruzioni(avvisi, oggi);
  assert.equal(elenco.length, 1);
  assert.equal(elenco[0].id, 'a');
  assert.deepEqual(elenco[0].linee, ['25']);
  assert.equal(elenco[0].fonteUrl, '');
});

test('accessibilità live: fresco, guasto e sconosciuto non sono la stessa cosa', () => {
  const adesso = 1700000000000;
  const live = M.normalizzaAccessibilitaLive({
    schema: 1,
    stati: [
      { id: 'F1', stato: 'ok', ascensore: 'ok', accesso: 'ok', ts: adesso - 60000 },
      { id: 'F2', stato: 'guasto', ascensore: 'guasto', ts: adesso - 60000 },
      { id: 'F3', stato: 'ok', ascensore: 'ok', ts: adesso - 3600000 },
      { id: 'F4', stato: 'ok', ascensore: 'ok', accesso: 'ok', banchina: 'guasto', ts: adesso - 60000 }
    ]
  });
  assert.equal(M.stepFree(M.statoLive(live, 'F1', adesso, 15 * 60000)), true);
  assert.equal(M.stepFree(M.statoLive(live, 'F2', adesso, 15 * 60000)), false);
  // Un dato vecchio non diventa un «sì».
  assert.equal(M.statoLive(live, 'F3', adesso, 15 * 60000).fresco, false);
  assert.equal(M.stepFree(M.statoLive(live, 'F3', adesso, 15 * 60000)), null);
  assert.equal(M.stepFree(M.statoLive(live, 'F4', adesso, 15 * 60000)), false);
  assert.equal(M.stepFree(M.statoLive(live, 'MAI', adesso, 15 * 60000)), null);
});

test('il briefing del pendolarismo dice linea, ora e arrivo', () => {
  const esito = {
    arrivo: 33000,
    camminoFinale: 120,
    tappe: [{ linea: '25', partenza: 32400, daNome: 'Idice' }]
  };
  const testo = M.testoBriefingPendolarismo(esito, { n: 5, testo: '5 osservazioni · 4 in orario' });
  assert.match(testo, /Linea 25 alle 09:00 da Idice/);
  assert.match(testo, /arrivo 09:12/);
  assert.match(testo, /5 osservazioni/);
});
