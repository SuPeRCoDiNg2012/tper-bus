'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const Lingua = require('../lingua');

test('traduce le voci del menu e lascia stare i nomi propri', () => {
  assert.equal(Lingua.traduci('Impostazioni'), 'Settings');
  assert.equal(Lingua.traduci('  Partenza  '), '  From  ');
  assert.equal(Lingua.traduci('Piazza Maggiore'), 'Piazza Maggiore');
  assert.equal(Lingua.traduci('Stazione Centrale'), 'Stazione Centrale');
  assert.equal(Lingua.traduci('Via Indipendenza 12'), 'Via Indipendenza 12');
});

test('traduce le righe composte senza toccare i numeri', () => {
  assert.equal(Lingua.traduci('Palina 100 · Zona 500 · 29 · A'), 'Stop 100 · Zone 500 · 29 · A');
  assert.equal(Lingua.traduci('Linea 20 · 19:28'), 'Line 20 · 19:28');
  assert.equal(Lingua.traduci('Indirizzo · zona 500'), 'Address · zone 500');
});

test('le notifiche dell’ultima corsa hanno una versione inglese', () => {
  assert.equal(Lingua.traduci('Ultima corsa tra 12 min'), 'Last bus in 12 min');
  assert.equal(Lingua.traduci('Ultima corsa alle 21:14'), 'Last bus at 21:14');
  assert.equal(Lingua.traduci('5 min a piedi'), '5 min on foot');
});

test('quello che non è nel dizionario resta com’è', () => {
  assert.equal(Lingua.traduci(''), '');
  assert.equal(Lingua.traduci('39032'), '39032');
  assert.equal(Lingua.traduci('Compra biglietto'), 'Buy ticket');
  assert.equal(Lingua.traduci('In bici fino a'), 'By bike to');
  assert.equal(Lingua.traduci('Accessibilità del percorso'), 'Route accessibility');
  assert.equal(Lingua.traduci('Bus in tempo reale sulla mappa'), 'Live buses on the map');
  assert.equal(Lingua.traduci('Cantieri sulla mappa'), 'Roadworks on the map');
  assert.equal(Lingua.traduci('Rivendite sulla mappa'), 'Ticket shops on the map');
  assert.equal(Lingua.traduci('Accessibilità · Fermata di salita non accessibile · Ugo Bassi'),
    'Accessibility · Boarding stop not accessible · Ugo Bassi');
  assert.equal(Lingua.traduci('Accessibilità · Fermata di discesa non accessibile · Stazione · Ascensore o accesso guasto alla discesa · Stazione'),
    'Accessibility · Alighting stop not accessible · Stazione · Lift or access out of service at alighting · Stazione');
  assert.equal(Lingua.traduci('Accessibilità · Ascensore o accesso guasto alla salita · Ugo Bassi'),
    'Accessibility · Lift or access out of service at boarding · Ugo Bassi');
});

test('traduce Impostazioni, pannelli e testi dinamici', () => {
  assert.equal(Lingua.traduci('Silenzio dei push'), 'Push quiet hours');
  assert.equal(Lingua.traduci('Tempo reale'), 'Real time');
  assert.equal(Lingua.traduci('Dati'), 'Data');
  assert.equal(Lingua.traduci('Data'), 'Date');
  assert.equal(Lingua.traduci('Fermate aggiornate al 5 nov 2026. Prezzi indicativi: verifica su tper.it.'),
    'Stops updated on 5 Nov 2026. Fares are indicative: check tper.it.');
  assert.equal(Lingua.traduci('Aggiornate al 10 dic 2026'), 'Updated on 10 Dec 2026');
  assert.equal(Lingua.traduci('Tutte le città'), 'All cities');
  assert.equal(Lingua.traduci('Le mie linee (2)'), 'My lines (2)');
  assert.equal(Lingua.traduci('Deviazioni e aggiornamenti'), 'Diversions and updates');
  assert.equal(Lingua.traduci('Stato del servizio'), 'Service status');
  assert.equal(Lingua.traduci('Orari in tempo reale (HelloBus)'), 'Live bus times (HelloBus)');
  assert.equal(Lingua.traduci('Percorsi a piedi (Valhalla)'), 'Walking routes (Valhalla)');
  assert.equal(Lingua.traduci('irraggiungibile'), 'unreachable');
  assert.equal(Lingua.traduci('contenuto non valido'), 'invalid content');
});

test('traduce i testi dinamici di fermata, linea e percorso', () => {
  assert.equal(Lingua.traduci('Partenza Oggi 09:00'), 'Departure Today 09:00');
  assert.equal(Lingua.traduci('Arrivo entro 09:30'), 'Arrive by 09:30');
  assert.equal(Lingua.traduci('1h e 32min · 2,30 €'), '1h 32min · €2.30');
  assert.equal(Lingua.traduci('Soluzione 1: dalle 09:05 alle 09:26, 22 minuti, linea 25, poi linea 27, 1 cambio, consigliata'),
    'Option 1: from 09:05 to 09:26, 22 minutes, line 25, then line 27, 1 change, recommended');
  assert.equal(Lingua.traduci('Linea A, tra 1 minuto, orario previsto, direzione Poliambulatorio Rizzoli'),
    'Line A, in 1 minute, scheduled, towards Poliambulatorio Rizzoli');
  assert.equal(Lingua.traduci('Orario previsto: 09:05 da Piazza Maggiore'), 'Scheduled: 09:05 from Piazza Maggiore');
  assert.equal(Lingua.traduci('Live non ancora disponibile'), 'Live not available yet');
  assert.equal(Lingua.traduci('Nessun altro bus oggi. Prima corsa domani alle 05:10 · linea 20.'),
    'No more buses today. First bus tomorrow at 05:10 · line 20.');
  assert.equal(Lingua.traduci('Servizio attivo oggi · ultima corsa 20:00'), 'Service running today · last bus 20:00');
  assert.equal(Lingua.traduci('1 corsa su 6 con dati in tempo reale'), '1 of 6 buses with live data');
  assert.equal(Lingua.traduci('Fermate: salita Accessibile · discesa Non accessibile'),
    'Stops: boarding Accessible · alighting Not accessible');
  assert.equal(Lingua.traduci('Fonte salita: Comune · discesa: TPER'), 'Source boarding: Comune · discesa: TPER');
  assert.equal(Lingua.traduci('1 zona · Area Urbana Bologna'), '1 zone · Bologna urban area');
  assert.equal(Lingua.traduci('Apri Roger (canale ufficiale)'), 'Open Roger (official channel)');
  assert.equal(Lingua.traduci('ORARIO'), 'SCHEDULED');
  assert.equal(Lingua.traduci('Bus 25 alle 09:05.'), 'Bus 25 at 09:05.');
  assert.equal(Lingua.traduci('Cantieri attivi vicini'), 'Nearby active roadworks');
  assert.equal(Lingua.traduci('Cantiere lungo il percorso'), 'Roadworks on your route');
  assert.equal(Lingua.traduci('Cantiere · VIA DI PROVA'), 'Roadworks · VIA DI PROVA');
  assert.equal(Lingua.traduci('fino al 31/12/2030'), 'until 31/12/2030');
  assert.equal(Lingua.traduci('Treno 25 delle 09:05'), 'Train 25 at 09:05');
  assert.equal(Lingua.traduci('Cambio · 4 min'), 'Change · 4 min');
  assert.equal(Lingua.traduci('1 cambio · arrivo 09:26'), '1 change · arrival 09:26');
  assert.equal(Lingua.traduci('Orario programmato · conf. 60%'), 'Scheduled time · confidence 60%');
  assert.equal(Lingua.traduci('Bus 25 alle 09:05 · tempo reale non raggiungibile'),
    'Bus 25 at 09:05 · live data unreachable');
  assert.equal(Lingua.traduci('Cambio perso: con questo ritardo la corsa per 27 non ti aspetta.'),
    'Missed connection: with this delay the bus to 27 will not wait for you.');
  assert.equal(Lingua.traduci('I push automatici tacciono dalle 23:00–06:00. L\'ultima corsa e il promemoria feriale arrivano lo stesso.'),
    'Automatic pushes stay quiet from 23:00–06:00. The last bus and the weekday reminder still arrive.');
});

test('i contenuti TPER in italiano non vengono spezzati a metà', () => {
  const titolo = 'Sciopero generale nazionale di venerdì 4 dicembre: modalità per i servizi Tper';
  assert.equal(Lingua.traduci(titolo), titolo);
});

test('traduce in inglese e nelle lingue extra i testi di affollamento, percorso e fermata', () => {
  assert.equal(Lingua.traduci('Posti liberi', 'en'), 'Seats available');
  assert.equal(Lingua.traduci('Segnala ostacolo', 'en'), 'Report an obstacle');
  assert.equal(Lingua.traduci('6 min a piedi · qualche ritardo', 'ar'), '6 دقيقة مشي · بعض التأخير');
  assert.equal(Lingua.traduci('09:10 da Bologna - Farini', 'ur'), '09:10 سے Bologna - Farini');
  assert.equal(Lingua.traduci('· stima', 'zh'), '· 估计');
  assert.equal(Lingua.traduci('La pedana è del mezzo, non della fermata: «non dichiarata» non significa assente.', 'zh'),
    '坡道属于车辆，不属于车站：“未声明”并不代表没有。');
  assert.equal(Lingua.traduci('5 fermate · 11 min', 'zh'), '5 站 · 11 min');
  assert.equal(Lingua.traduci('6 min a piedi · qualche ritardo', 'ro'), '6 min pe jos · ușoare întârzieri');
  assert.equal(Lingua.traduci('Rivendite TPER vicine', 'en'), 'Nearby TPER ticket shops');
  assert.equal(Lingua.traduci('Rivendite TPER vicine', 'ar'), 'نقاط بيع TPER القريبة');
  assert.equal(Lingua.traduci('Rivendite sulla mappa', 'ro'), 'Puncte de vânzare pe hartă');
  assert.equal(Lingua.traduci('Rivendite TPER vicine', 'zh'), '附近的 TPER 售票点');
});

test('traduce in inglese la riga dell’intelligenza del percorso', () => {
  assert.equal(Lingua.traduci('Arrivo previsto 08:19–08:23 · fiducia alta', 'en'),
    'Expected arrival 08:19–08:23 · high confidence');
  assert.equal(Lingua.traduci('Esci alle 08:13 (2 min dopo)', 'en'), 'Leave at 08:13 (2 min later)');
  assert.equal(Lingua.traduci('Piano B: linea 25+27 alle 08:20 (+4 min)', 'en'),
    'Plan B: line 25+27 at 08:20 (+4 min)');
});
