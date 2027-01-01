#!/usr/bin/env python3
"""Genera data/varianti-orari.json dalle corse BusOne.

BusOne pubblica lo stesso GTFS TPER con i route_id delle varianti (19A, 19C,
94/…). Il dataset dell'app usa la linea base (19), quindi serve un ponte:
ogni corsa TPER viene riconosciuta per linea base, sequenza di fermate e ora
di partenza, e prende il nome della variante BusOne.

I codici fermata BusOne cambiano formato nel tempo: `stop_id` può avere un
prefisso (`b1`, `f646002`) e il codice vero è in `stop_code`. La sequenza
viene quindi costruita dal campo `stop_code` (con ripiego sul `stop_id`
normalizzato), così le corse si abbinano anche con i nuovi codici.

Uso:
  python scripts/genera-varianti-orari.py
  python scripts/genera-varianti-orari.py --gtfs cartella-o-zip --orari data/orari.json --uscita data/varianti-orari.json

Se il file di uscita esiste già, le chiavi ancora valide per gli orari
attuali vengono mantenute e aggiornate con quelle trovate nel GTFS.
"""

import csv
import io
import json
import os
import re
import urllib.request
import zipfile
from collections import defaultdict
from datetime import date
from pathlib import Path

RADICE = Path(__file__).resolve().parent.parent
ORARI = RADICE / "data" / "orari.json"
USCITA = RADICE / "data" / "varianti-orari.json"
URL = "https://proxy.busone.app/tper/gtfs.zip"


def normalizza_fermata(valore):
    return re.sub(r"^[bf](?=\d)", "", str(valore).strip())


def base_linea(nome):
    testo = str(nome or "").strip().upper()
    sfm = re.match(r"^S(\d+)[A-Z]$", testo)
    if sfm:
        return "S" + sfm.group(1)
    bus = re.match(r"^(\d+)(?:[A-Z]+|/)$", testo)
    return bus.group(1) if bus else testo


def secondi(orario):
    ore, minuti, sec = (int(parte) for parte in orario.split(":"))
    return ore * 3600 + minuti * 60 + sec


def impronta_corsa(testo):
    """FNV-1a a 64 bit, identica a `routing.js`."""
    valore = 0xCBF29CE484222325
    for byte in testo.encode("utf-8"):
        valore ^= byte
        valore = (valore * 0x100000001B3) & 0xFFFFFFFFFFFFFFFF
    return format(valore, "016x")


def chiave_corsa(base, inizio, sequenza):
    """Chiave stabile: linea base, ora di partenza e fermate in ordine."""
    return impronta_corsa(base + "|" + str(int(inizio)) + "|" + ",".join(sequenza))


def leggi_orari(percorso):
    with percorso.open(encoding="utf-8") as file:
        dati = json.load(file)
    fermate = dati["fermate"]
    nomi = dati["linee"]
    corse = dati["corse"]

    indice = defaultdict(list)
    chiavi = {}
    for numero, corsa in enumerate(corse):
        fermata = corsa[2]
        inizio = corsa[3]
        sequenza = [normalizza_fermata(fermate[fermata])]
        for posizione in range(4, len(corsa), 2):
            fermata += corsa[posizione]
            sequenza.append(normalizza_fermata(fermate[fermata]))
        base = base_linea(nomi[corsa[0]][0])
        indice[(base, tuple(sequenza), inizio)].append(numero)
        chiavi[numero] = chiave_corsa(base, inizio, sequenza)
    return indice, chiavi, dati["aggiornato"]


def scarica_gtfs(percorso=None):
    if percorso:
        if Path(percorso).is_dir():
            return Path(percorso)
        return zipfile.ZipFile(percorso)
    richiesta = urllib.request.Request(URL, headers={
        "User-Agent": "MuoviBologna/1.0 (varianti orari)",
        "X-BusOne-Client": "MuoviBologna (https://github.com/SuPeRCoDiNg2012/tper-bus)",
        "X-BusOne-Use": "personal"
    })
    with urllib.request.urlopen(richiesta, timeout=120) as risposta:
        return zipfile.ZipFile(io.BytesIO(risposta.read()))


def leggi_csv(archivio, nome):
    if isinstance(archivio, Path):
        with (archivio / nome).open(encoding="utf-8-sig", newline="") as file:
            return list(csv.DictReader(file))
    with archivio.open(nome) as file:
        return list(csv.DictReader(io.TextIOWrapper(file, encoding="utf-8-sig")))


def codici_fermata(archivio):
    """stop_id BusOne -> codice fermata TPER (stop_code, o stop_id ripulito)."""
    codici = {}
    for riga in leggi_csv(archivio, "stops.txt"):
        stop_id = str(riga.get("stop_id") or "").strip()
        if not stop_id:
            continue
        codice = str(riga.get("stop_code") or "").strip()
        codici[stop_id] = normalizza_fermata(codice or stop_id)
    return codici


def trova_varianti(archivio, indice, chiavi_corse):
    codici = codici_fermata(archivio)
    rotte = {riga["route_id"]: (riga.get("route_short_name") or "").strip().upper()
             for riga in leggi_csv(archivio, "routes.txt")}
    corse = leggi_csv(archivio, "trips.txt")
    fermate_corsa = defaultdict(list)
    for riga in leggi_csv(archivio, "stop_times.txt"):
        fermate_corsa[riga["trip_id"]].append(riga)
    for righe in fermate_corsa.values():
        righe.sort(key=lambda riga: int(riga["stop_sequence"]))

    varianti = {}
    for corsa in corse:
        nome = rotte.get(corsa["route_id"], "")
        if not nome or nome == base_linea(nome):
            continue
        righe = fermate_corsa.get(corsa["trip_id"], [])
        if len(righe) < 2:
            continue
        sequenza = tuple(
            codici.get(riga["stop_id"], normalizza_fermata(riga["stop_id"]))
            for riga in righe
        )
        orario = righe[0].get("departure_time") or righe[0].get("arrival_time") or ""
        if not orario:
            continue
        inizio = secondi(orario)
        spostamenti = (0, 30, -30, 60, -60)
        trovate = []
        for spostamento in spostamenti:
            trovate = indice.get((base_linea(nome), sequenza, inizio + spostamento), [])
            if trovate:
                break
        for numero in trovate:
            chiave = chiavi_corse[numero]
            precedente = varianti.get(chiave)
            if precedente and precedente != nome:
                raise SystemExit("conflitto per la chiave " + chiave + ": " + precedente + " / " + nome)
            varianti[chiave] = nome
    return varianti


def unisci_esistenti(uscita, validi, trovate):
    """Tiene le varianti già note ancora valide; quelle del GTFS hanno priorità."""
    mantenute = 0
    if not uscita.exists():
        return dict(sorted(trovate.items())), mantenute
    try:
        with uscita.open(encoding="utf-8") as file:
            vecchie = json.load(file).get("chiavi") or {}
    except (OSError, ValueError):
        return dict(sorted(trovate.items())), mantenute
    chiavi = {}
    for chiave, variante in vecchie.items():
        if chiave in validi and chiave not in trovate:
            chiavi[chiave] = variante
            mantenute += 1
    chiavi.update(trovate)
    return dict(sorted(chiavi.items())), mantenute


def argomenti():
    valori = {"gtfs": None, "orari": ORARI, "uscita": USCITA}
    elenco = os.sys.argv[1:]
    i = 0
    while i < len(elenco):
        nome = elenco[i]
        if nome in ("--gtfs", "--orari", "--uscita") and i + 1 < len(elenco):
            chiave = nome[2:]
            valori[chiave] = Path(elenco[i + 1])
            i += 2
        else:
            raise SystemExit("Argomento non riconosciuto: " + nome)
    return valori


def main():
    opzioni = argomenti()
    indice, chiavi_corse, aggiornato_orari = leggi_orari(opzioni["orari"])
    archivio = scarica_gtfs(opzioni["gtfs"])
    trovate = trova_varianti(archivio, indice, chiavi_corse)
    validi = set(chiavi_corse.values())
    chiavi, mantenute = unisci_esistenti(opzioni["uscita"], validi, trovate)

    dati = {
        "schema": 2,
        "aggiornato": date.today().isoformat(),
        "orariAggiornato": aggiornato_orari,
        "fonte": "BusOne GTFS (routes.txt): route_id delle varianti uniti alle corse TPER per linea base, fermate (stop_code) e ora di partenza",
        "chiavi": chiavi,
    }
    opzioni["uscita"].parent.mkdir(parents=True, exist_ok=True)
    opzioni["uscita"].write_text(
        json.dumps(dati, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
    if not trovate and mantenute:
        print("Nessuna variante BusOne abbinata alle corse TPER attuali: mantenute "
              + str(mantenute) + " chiavi esistenti.")
    print(f"{len(chiavi)} chiavi con variante ({len(trovate)} dal GTFS, {mantenute} mantenute) -> {opzioni['uscita']}")


if __name__ == "__main__":
    main()
