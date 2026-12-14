#!/usr/bin/env python3
"""Genera data/varianti-orari.json dalle corse BusOne.

BusOne pubblica lo stesso GTFS TPER con i route_id delle varianti (19A, 19C,
94/…). Il dataset dell'app usa la linea base (19), quindi serve un ponte:
ogni corsa TPER viene riconosciuta per linea base, sequenza di fermate e ora
di partenza, e prende il nome della variante BusOne.

Uso: python scripts/genera-varianti-orari.py
"""

import csv
import io
import json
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


def leggi_orari():
    with ORARI.open(encoding="utf-8") as file:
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


def scarica_gtfs():
    richiesta = urllib.request.Request(
        URL, headers={"User-Agent": "MuoviBologna/1.0 (varianti orari)"})
    with urllib.request.urlopen(richiesta, timeout=120) as risposta:
        return zipfile.ZipFile(io.BytesIO(risposta.read()))


def leggi_csv(archivio, nome):
    with archivio.open(nome) as file:
        return list(csv.DictReader(io.TextIOWrapper(file, encoding="utf-8-sig")))


def main():
    indice, chiavi_corse, aggiornato_orari = leggi_orari()
    archivio = scarica_gtfs()
    rotte = {riga["route_id"]: riga["route_short_name"].strip().upper()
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
        sequenza = tuple(normalizza_fermata(riga["stop_id"]) for riga in righe)
        inizio = secondi(righe[0]["departure_time"] or righe[0]["arrival_time"])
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

    dati = {
        "schema": 2,
        "aggiornato": date.today().isoformat(),
        "orariAggiornato": aggiornato_orari,
        "fonte": "BusOne GTFS (routes.txt): route_id delle varianti uniti alle corse TPER per linea base, fermate e ora di partenza",
        "chiavi": dict(sorted(varianti.items())),
    }
    USCITA.write_text(json.dumps(dati, ensure_ascii=False, separators=(",", ":")),
                      encoding="utf-8")
    print(f"{len(varianti)} chiavi con variante -> {USCITA}")


if __name__ == "__main__":
    main()
