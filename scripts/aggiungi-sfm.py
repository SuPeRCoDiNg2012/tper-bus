#!/usr/bin/env python3
"""
aggiungi-sfm.py

Aggiunge al dataset le linee ferroviarie suburbane SFM di Bologna leggendo gli
orari ufficiali SFMBO (PDF), non un GTFS ferroviario che non esiste:

  S1A  Porretta Terme – Bologna Centrale – Pianoro
  S1B  Bologna Centrale – San Benedetto Val di Sambro
  S2B  Bologna Centrale – Portomaggiore (oggi bus sostitutivo)
  S3   Bologna Centrale – Poggio Rusco
  S4A  Bologna Centrale – Ferrara
  S4B  Bologna Centrale – Imola
  S5   Bologna Centrale – Modena

S2A è già importata da `aggiungi-treni-locali.js` e non viene toccata.

USO
  python3 scripts/aggiungi-sfm.py [cartella-pdf]

Senza cartella scarica i PDF in `.tmp-sfm/pdf`. Richiede il `pdftotext` di
Xpdf (la modalità `-table` non esiste in poppler). Le corse con orari non
monotoni o sequenze incomplete vengono scartate: meglio una linea in meno che
un orario inventato.
"""

import datetime
import gzip
import json
import math
import os
import re
import subprocess
import sys
import unicodedata
import urllib.request

RADICE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CARTELLA_PDF = sys.argv[1] if len(sys.argv) > 1 else os.path.join(RADICE, ".tmp-sfm", "pdf")
FILE_ORARI = os.path.join(RADICE, "data", "orari.json")
FILE_TRACCIATI = os.path.join(RADICE, "data", "tracciati.json")
FILE_FERMATE = os.path.join(RADICE, "data", "fermate.json")
FILE_LINEE = os.path.join(RADICE, "data", "linee-per-fermata.json")

PDF = {
    "S1": ("S1A_Porretta_Bologna_Pianoro.pdf",
           "https://www.sfmbo.it/Engine/RAServeFile.php/f/Orari/Orario_linea_S1A_Porretta_Bologna_Pianoro.pdf"),
    "S1B": ("S1B_San_Benedetto_VS_Bologna_C.pdf",
            "https://www.sfmbo.it/Engine/RAServeFile.php/f/Orari/Orario_linea_S1B_Bologna_SBVDS_CP.pdf"),
    "S2B": ("S2B_Portomaggiore-Bologna_C.pdf",
            "https://www.sfmbo.it/Engine/RAServeFile.php/f/Orari/Orario_linea_S2B_Bologna-Portomaggiore.pdf"),
    "S3": ("S3_Poggio_Rusco-Bologna_C.pdf",
           "https://www.sfmbo.it/Engine/RAServeFile.php/f/Orari/Orario_linea_S3_Bologna_Poggio_Rusco.pdf"),
    "S4A": ("S4A_Ferrara-Bologna_C.pdf",
            "https://www.sfmbo.it/Engine/RAServeFile.php/f/Orari/Orario_linea_S4A_Bologna_Ferrara.pdf"),
    "S4B": ("S4B_Imola-Bologna_C.pdf",
            "https://www.sfmbo.it/Engine/RAServeFile.php/f/Orari/Orario_linea_S4B_Bologna_Imola.pdf"),
    "S5": ("S5_Modena_-Bologna_C.pdf",
           "https://www.sfmbo.it/Engine/RAServeFile.php/f/Orari/Orario_linea_S5_Bologna_Modena.pdf"),
}

# Orario regionale completo ER: raccolta ufficiale SFMBO di riferimento per le
# linee non coperte dai singoli PDF di linea (es. S2B).
PDF_ER_COMPLETO = ("Orario_regionale_ER_completo.pdf",
                   "https://www.sfmbo.it/Engine/RAServeFile.php/f/Orari/Orario_regionale_ER_completo.pdf")

# Nomi delle fermate come compaiono nei PDF e ID già presenti nel dataset.
STAZIONI = {
    "Bologna Centrale": ("TRN001", "Bologna - Stazione Centrale", 44.506234, 11.342267),
    "Bologna S. Vitale": ("TRN038", "Bologna - San Vitale", 44.496028, 11.3730902),
    "Bologna Mazzini": ("TRN039", "Bologna - Mazzini", 44.4826161, 11.3762573),
    "Bologna S. Ruffillo": ("TRN040", "Bologna - San Ruffillo", 44.4626716, 11.3730831),
    "Rastignano": ("TRN041", "Rastignano - Stazione", 44.4432202, 11.3574417),
    "Musiano-Pian di M.": ("TRN042", "Musiano - Pian di Macina", 44.400917, 11.3439518),
    "Pianoro": ("TRN011", "Pianoro - Stazione", 44.3805968, 11.3407395),
    "Monzuno-Vado": ("TRN062", "Monzuno - Vado", 44.3221925, 11.2623979),
    "Grizzana": ("TRN063", "Grizzana - Stazione", 44.2582781, 11.1812461),
    "S.Benedetto S.-C.P.": ("TRN064", "San Benedetto Val di Sambro - Castiglione", 44.2162142, 11.1896065),

    "Bologna Borgo Panigale": ("TRN012", "Bologna - Borgo Panigale", 44.5151514, 11.2849781),
    "Casteldebole": ("TRN013", "Casteldebole - Stazione", 44.5151514, 11.2849781),
    "Casalecchio Garibaldi": ("TRN004", "Casalecchio di Reno - Garibaldi", 44.4827287, 11.2727053),
    "Casalecchio di Reno": ("TRN027", "Casalecchio di Reno - Stazione", 44.4743616, 11.2762664),
    "Borgonuovo": ("TRN028", "Borgonuovo - Stazione", 44.4436713, 11.2751224),
    "Pontecchio Marconi": ("TRN029", "Pontecchio Marconi - Stazione", 44.4231444, 11.2692971),
    "Sasso Marconi": ("TRN007", "Sasso Marconi - Stazione", 44.3949767, 11.2542794),
    "Lama di Reno": ("TRN030", "Lama di Reno - Stazione", 44.3629121, 11.2143023),
    "Marzabotto": ("TRN008", "Marzabotto - Stazione", 44.3412514, 11.207399),
    "Pian di Venola": ("TRN031", "Pian di Venola - Stazione", 44.3331145, 11.1902266),
    "Pioppe di Salvaro": ("TRN032", "Pioppe di Salvaro - Stazione", 44.3107789, 11.161913),
    "Vergato": ("TRN033", "Vergato - Stazione", 44.2829511, 11.1144287),
    "Carbona": ("TRN034", "Carbona - Stazione", 44.2470591, 11.0963832),
    "Riola": ("TRN035", "Riola - Stazione", 44.2298903, 11.053558),
    "Silla": ("TRN036", "Silla - Stazione", 44.201, 11.018),
    "Porretta Terme": ("TRN037", "Porretta Terme - Stazione", 44.1559659, 10.9781072),

    "Calderara-Bargellino": ("TRN050", "Calderara - Bargellino", 44.5442561, 11.2673575),
    "Osteria Nuova": ("TRN051", "Osteria Nuova - Stazione", 44.5849298, 11.2351638),
    "S. Giovanni in Persiceto": ("TRN052", "San Giovanni in Persiceto - Stazione", 44.6431931, 11.1894015),
    "Crevalcore": ("TRN053", "Crevalcore - Stazione", 44.7191154, 11.1525029),
    "Camposanto": ("TRN054", "Camposanto - Stazione", 44.7883675, 11.1431024),
    "S. Felice sul Panaro": ("TRN055", "San Felice sul Panaro - Stazione", 44.8345844, 11.1404244),
    "Mirandola": ("TRN056", "Mirandola - Stazione", 44.8916681, 11.1118719),
    "Poggio Rusco": ("TRN057", "Poggio Rusco - Stazione", 44.9818151, 11.1244434),

    "S. Pietro in Casale": ("TRN045", "San Pietro in Casale - Stazione", 44.6979493, 11.4047318),
    "Ferrara": ("TRN046", "Ferrara - Stazione", 44.8428777, 11.6039031),

    "San Lazzaro di Savena": ("TRN003", "San Lazzaro di Savena - Stazione", 44.478, 11.408),
    "Ozzano dell'Emilia": ("TRN047", "Ozzano dell'Emilia - Stazione", 44.4507733, 11.4875419),
    "Varignana": ("TRN048", "Varignana - Stazione", 44.4369684, 11.5225689),
    "Castel S. Pietro Terme": ("TRN049", "Castel San Pietro Terme - Stazione", 44.407365, 11.5977165),
    "Imola": ("TRN010", "Imola - Stazione", 44.359375, 11.718726),

    "Anzola dell'Emilia": ("TRN058", "Anzola dell'Emilia - Stazione", 44.5509657, 11.1966226),
    "Samoggia": ("TRN059", "Samoggia - Stazione", 44.5673223, 11.1462846),
    "Castelfranco d'Emilia": ("TRN060", "Castelfranco Emilia - Stazione", 44.5974173, 11.0565579),
    "Modena": ("TRN061", "Modena - Stazione", 44.6543308, 10.9305293),

    "Bologna C.le Autostazione": ("TRN065", "Bologna - Autostazione", 44.5043, 11.3412),
    "Bologna Zanolini": ("TRN066", "Bologna - Zanolini", 44.4972, 11.359371),
    "Bologna Rimesse": ("TRN067", "Bologna - Rimesse", 44.493416, 11.373431),
    "Bologna S. Rita": ("TRN068", "Bologna - Santa Rita", 44.493502, 11.383132),
    "Bologna Via Larga": ("TRN069", "Bologna - Via Larga", 44.4970758, 11.3932474),
    "Bologna Roveri": ("TRN070", "Bologna - Roveri", 44.497562, 11.410567),
    "Cà dell'Orbo": ("TRN071", "Cà dell'Orbo - Stazione", 44.500714, 11.433867),
    "Castenaso Stellina": ("TRN072", "Castenaso - Stellina", 44.504963, 11.457392),
    "Castenaso": ("TRN073", "Castenaso - Stazione", 44.5034266, 11.4721437),
    "Budrio stazione": ("TRN074", "Budrio - Stazione", 44.5330286, 11.5286135),
    "Budrio Centro": ("TRN075", "Budrio - Centro", 44.540968, 11.527321),
    "Mezzolara": ("TRN076", "Mezzolara - Stazione", 44.587687, 11.565022),
    "Guarda": ("TRN077", "Guarda - Stazione", 44.6105736, 11.6220614),
    "Molinella": ("TRN078", "Molinella - Stazione", 44.6273007, 11.6683575),
    "Consandolo": ("TRN079", "Consandolo - Stazione", 44.6638662, 11.7768558),
    "Portomaggiore": ("TRN080", "Portomaggiore - Stazione", 44.6968307, 11.799931),
}

LINEE = [
    {
        "nome": "S1B", "tipo": 2, "pdf": "S1B", "minimo": 9,
        "fermate": [
            "Bologna Centrale", "Bologna S. Vitale", "Bologna Mazzini", "Bologna S. Ruffillo",
            "Rastignano", "Musiano-Pian di M.", "Pianoro", "Monzuno-Vado", "Grizzana",
            "S.Benedetto S.-C.P.",
        ],
        "capolinea": ("Bologna Centrale", "S.Benedetto S.-C.P."),
    },
    {
        "nome": "S2B", "tipo": 3, "pdf": "S2B", "minimo": 6, "codici": "tutti",
        "fermate": [
            "Bologna C.le Autostazione", "Bologna Zanolini", "Bologna Rimesse", "Bologna S. Rita",
            "Bologna Via Larga", "Bologna Roveri", "Cà dell'Orbo", "Castenaso Stellina",
            "Castenaso", "Budrio stazione", "Budrio Centro", "Mezzolara", "Guarda", "Molinella",
            "Consandolo", "Portomaggiore",
        ],
        "capolinea": None,
    },
    {
        "nome": "S3", "tipo": 2, "pdf": "S3", "minimo": 7,
        "fermate": [
            "Bologna Centrale", "Calderara-Bargellino", "Osteria Nuova", "S. Giovanni in Persiceto",
            "Crevalcore", "Camposanto", "S. Felice sul Panaro", "Mirandola", "Poggio Rusco",
        ],
        "capolinea": ("Bologna Centrale", "Poggio Rusco"),
    },
    {
        "nome": "S4A", "tipo": 2, "pdf": "S4A", "minimo": 3,
        "fermate": ["Bologna Centrale", "Calderara-Bargellino", "Osteria Nuova", "S. Pietro in Casale", "Ferrara"],
        "capolinea": ("Bologna Centrale", "Ferrara"),
    },
    {
        "nome": "S4B", "tipo": 2, "pdf": "S4B", "minimo": 5,
        "fermate": [
            "Bologna Centrale", "Bologna S. Vitale", "San Lazzaro di Savena", "Ozzano dell'Emilia",
            "Varignana", "Castel S. Pietro Terme", "Imola",
        ],
        "capolinea": ("Bologna Centrale", "Imola"),
    },
    {
        "nome": "S5", "tipo": 2, "pdf": "S5", "minimo": 4,
        "fermate": ["Bologna Centrale", "Anzola dell'Emilia", "Samoggia", "Castelfranco d'Emilia", "Modena"],
        "capolinea": ("Bologna Centrale", "Modena"),
        "obbligatorie": ("Anzola dell'Emilia", "Samoggia"),
    },
]

PERIODI_FILE = os.path.join(RADICE, "scripts", "periodi-validita.json")
MESI = {
    "gennaio": 1, "febbraio": 2, "marzo": 3, "aprile": 4, "maggio": 5, "giugno": 6,
    "luglio": 7, "agosto": 8, "settembre": 9, "ottobre": 10, "novembre": 11, "dicembre": 12,
}


def leggi_periodi():
    try:
        with open(PERIODI_FILE, encoding="utf-8") as file:
            return json.load(file)
    except (OSError, ValueError) as errore:
        sys.exit("Errore: scripts/periodi-validita.json non leggibile: " + str(errore))


def seconda_domenica(anno, mese):
    primo = datetime.date(anno, mese, 1)
    giorno = 1 + ((6 - primo.weekday()) % 7) + 7
    return datetime.date(anno, mese, giorno)


def periodo_stagionale(oggi):
    """Stessa regola di scripts/freschezza.js: seconda domenica di giugno e
    di dicembre, con fine alla vigilia del cambio successivo."""
    anno = oggi.year
    giugno = seconda_domenica(anno, 6)
    dicembre = seconda_domenica(anno, 12)
    numero = lambda data: int(data.strftime("%Y%m%d"))
    if oggi >= dicembre:
        return {"inizio": numero(dicembre), "fine": numero(seconda_domenica(anno + 1, 6) - datetime.timedelta(days=1))}
    if oggi >= giugno:
        return {"inizio": numero(giugno), "fine": numero(dicembre - datetime.timedelta(days=1))}
    return {"inizio": numero(seconda_domenica(anno - 1, 12)), "fine": numero(giugno - datetime.timedelta(days=1))}


def estrai_validita(testo):
    """Legge la validità in copertina, come `estraiValiditaPdf` di scadenze.js:
    l'anno è il primo 20xx del testo (titolo «2026-2027» o «2026») e, se la
    data di fine è precedente a quella di inizio, la fine cade l'anno dopo.
    Restituisce None se non la riconosce."""
    pulito = re.sub(r"\s+", " ", str(testo or "")).strip()
    if not pulito:
        return None
    mese = r"(gennaio|febbraio|marzo|aprile|maggio|giugno|luglio|agosto|settembre|ottobre|novembre|dicembre)"
    trovato = re.search(r"(\d{1,2})\s+" + mese + r"\s*[-–—]\s*(\d{1,2})\s+" + mese, pulito, re.I)
    if not trovato:
        return None
    anno = re.search(r"\b(20\d{2})\b", pulito)
    if not anno:
        return None
    anno_inizio = int(anno.group(1))
    mese_inizio = MESI[trovato.group(2).lower()]
    mese_fine = MESI[trovato.group(4).lower()]
    try:
        inizio = datetime.date(anno_inizio, mese_inizio, int(trovato.group(1)))
        fine = datetime.date(anno_inizio, mese_fine, int(trovato.group(3)))
        if fine < inizio:
            fine = datetime.date(anno_inizio + 1, mese_fine, int(trovato.group(3)))
    except ValueError:
        return None
    if inizio > fine:
        return None
    return {"inizio": int(inizio.strftime("%Y%m%d")), "fine": int(fine.strftime("%Y%m%d"))}


def periodo_dichiarato(dichiarate):
    """Periodo dichiarato dalla maggioranza dei PDF riconosciuti; a parità di
    voti vince il più recente. None se nessun PDF dichiara un periodo valido."""
    conteggi = {}
    for voce in dichiarate or []:
        if not isinstance(voce, dict):
            continue
        try:
            inizio = int(voce["inizio"])
            fine = int(voce["fine"])
        except (KeyError, TypeError, ValueError):
            continue
        if inizio <= fine:
            conteggi[(inizio, fine)] = conteggi.get((inizio, fine), 0) + 1
    if not conteggi:
        return None
    inizio, fine = max(conteggi.items(), key=lambda coppia: (coppia[1], coppia[0]))[0]
    return {"inizio": inizio, "fine": fine}


def scegli_periodo(attuale, dichiarato, oggi):
    """Stessa regola di scegliPeriodo in scripts/freschezza.js."""
    def valido(voce):
        if not isinstance(voce, dict):
            return None
        try:
            inizio = int(voce["inizio"])
            fine = int(voce["fine"])
            datetime.datetime.strptime(str(inizio), "%Y%m%d")
            datetime.datetime.strptime(str(fine), "%Y%m%d")
        except (KeyError, TypeError, ValueError):
            return None
        return {"inizio": inizio, "fine": fine} if inizio <= fine else None

    corrente = valido(attuale)
    pdf = valido(dichiarato)
    uguale = lambda a, b: bool(a and b and a["inizio"] == b["inizio"] and a["fine"] == b["fine"])
    if not corrente:
        return pdf, False, ("pdf" if pdf else None), ("corrente" if pdf else "non-riconosciuta")
    if pdf and pdf["inizio"] >= corrente["inizio"] and pdf["fine"] > corrente["fine"]:
        return pdf, True, "pdf", "nuova"
    if int(oggi.strftime("%Y%m%d")) <= corrente["fine"]:
        stessa = uguale(pdf, corrente)
        return corrente, False, ("pdf" if stessa else "json"), ("corrente" if stessa else ("precedente" if pdf else "non-riconosciuta"))
    atteso = periodo_stagionale(oggi)
    if atteso["fine"] > corrente["fine"]:
        return atteso, not uguale(corrente, atteso), "calendario", ("precedente" if pdf else "non-riconosciuta")
    return corrente, False, "json", ("precedente" if pdf else "non-riconosciuta")


def aggiorna_periodo_sfm(periodo):
    dati = leggi_periodi()
    if int(dati.get("SFM", {}).get("inizio", 0)) == periodo["inizio"] and int(dati.get("SFM", {}).get("fine", 0)) == periodo["fine"]:
        return False
    dati["SFM"] = {"inizio": periodo["inizio"], "fine": periodo["fine"]}
    with open(PERIODI_FILE, "w", encoding="utf-8", newline="\n") as file:
        json.dump(dati, file, ensure_ascii=False, indent=2)
        file.write("\n")
    return True


def normalizza(testo):
    testo = unicodedata.normalize("NFD", str(testo or "").lower())
    testo = "".join(c for c in testo if unicodedata.category(c) != "Mn")
    return re.sub(r"[^a-z0-9]", "", testo)


SIMBOLI = set("LoMK0¥¦¡±&$BDACI")
SIMBOLI_TRENO = set("LoMK")
SIMBOLI_BUS = set("0")
CODICE_RE = re.compile(r"^B?\d{4,6}$")
ORARIO_RE = re.compile(r"\b(\d{1,2})\.(\d{2})\b")
_TESTI_PDF = {}


def testo_pdf(percorso):
    """Testo `pdftotext -table` del PDF (una pagina per form feed)."""
    if percorso in _TESTI_PDF:
        return _TESTI_PDF[percorso]
    eseguibile = os.environ.get("PDFTOTEXT", "pdftotext")
    try:
        esito = subprocess.run(
            [eseguibile, "-table", "-enc", "UTF-8", percorso, "-"],
            stdout=subprocess.PIPE, stderr=subprocess.PIPE, check=False,
        )
    except OSError as errore:
        sys.exit("Errore: pdftotext non disponibile (" + str(errore) + "). Estrai i PDF e passa la cartella --testo.")
    if esito.returncode != 0:
        sys.exit("Errore: pdftotext non riesce a leggere " + percorso + ": " + esito.stderr.decode("utf-8", "replace").strip())
    testo = esito.stdout.decode("utf-8", "replace")
    _TESTI_PDF[percorso] = testo
    return testo


def posizioni_codici(riga):
    return [
        (m.start(), m.group(0))
        for m in re.finditer(r"\S+", riga)
        if CODICE_RE.match(m.group(0))
    ]


def posizioni_simboli(riga):
    return [
        (m.start() + 0.5, m.group(0))
        for m in re.finditer(r"\S+", riga)
        if len(m.group(0)) == 1 and m.group(0) in SIMBOLI
    ]


def estrai_colonne(testo, fermate):
    """Colonne del layout IN TRENO: {pagina, codice, simbolo, note, fermate}.

    `fermate` è una lista di (nome, minuti) nell'ordine delle righe della
    tabella, cioè del viaggio. Il confronto dei nomi ignora spazi, accenti,
    maiuscole e punteggiatura.
    """
    bersagli = sorted(
        [(normalizza(nome), nome) for nome in fermate if normalizza(nome)],
        key=lambda voce: -len(voce[0]),
    )
    if not bersagli:
        return []
    colonne = []
    pagine = str(testo or "").replace("\r", "").split("\f")
    for indice_pagina, pagina in enumerate(pagine):
        righe = pagina.split("\n")
        if not any(re.search(r"\bKm\b", riga) for riga in righe):
            continue
        i = 0
        while i < len(righe):
            riga = righe[i]
            if ORARIO_RE.search(riga):
                i += 1
                continue
            codici = posizioni_codici(riga)
            if len(codici) < 2:
                i += 1
                continue
            km = None
            for k in range(i + 1, min(len(righe), i + 21)):
                if re.search(r"\bKm\b", righe[k]):
                    km = k
                    break
            if km is None:
                i += 1
                continue
            riga_simboli = None
            for k in range(i - 1, max(-1, i - 4), -1):
                if righe[k].strip():
                    riga_simboli = righe[k]
                    break
            simboli = posizioni_simboli(riga_simboli) if riga_simboli else []
            pos_km = righe[km].find("Km")
            fine = len(righe)
            for j in range(km + 1, len(righe)):
                if ORARIO_RE.search(righe[j]):
                    continue
                if len(posizioni_codici(righe[j])) < 2:
                    continue
                if any(re.search(r"\bKm\b", righe[z]) for z in range(j + 1, min(len(righe), j + 21))):
                    fine = j
                    break
            blocco = []
            for pos, codice in codici:
                centro = pos + len(codice) / 2
                simbolo = "?"
                migliore = None
                for pos_s, simbolo_s in simboli:
                    distanza = abs(pos_s - centro)
                    if migliore is None or distanza < migliore[0]:
                        migliore = (distanza, simbolo_s)
                if migliore and migliore[0] <= 9:
                    simbolo = migliore[1]
                note = ""
                for r in range(i + 1, km + 1):
                    for m in re.finditer(r"(?<!\S)(\d{1,3})(?!\S)", righe[r]):
                        if abs(m.start() + len(m.group(1)) / 2 - centro) <= 5:
                            note += m.group(1)
                blocco.append({
                    "pagina": indice_pagina + 1,
                    "codice": codice,
                    "pos": pos,
                    "simbolo": simbolo,
                    "note": note,
                    "fermate": [],
                })
            viste = [set() for _ in blocco]
            for r in range(km + 1, fine):
                linea = righe[r]
                if not linea.strip():
                    continue
                parte = linea[max(0, pos_km - 3):]
                testa = re.match(r"^\s*(\d{1,3}|-)\s+(.*)$", parte)
                if not testa:
                    continue
                nr = normalizza(testa.group(2))
                trovato = None
                for chiave, nome in bersagli:
                    if nr.startswith(chiave):
                        trovato = nome
                        break
                if not trovato:
                    continue
                for m in ORARIO_RE.finditer(linea):
                    centro_tempo = m.start() + len(m.group(0)) / 2
                    migliore = None
                    for indice, colonna in enumerate(blocco):
                        distanza = abs(centro_tempo - (colonna["pos"] + 2.5))
                        if migliore is None or distanza < migliore[0]:
                            migliore = (distanza, indice)
                    if not migliore or migliore[0] > 9:
                        continue
                    indice = migliore[1]
                    if trovato in viste[indice]:
                        continue
                    viste[indice].add(trovato)
                    blocco[indice]["fermate"].append(
                        (trovato, int(m.group(1)) * 60 + int(m.group(2)))
                    )
            for colonna in blocco:
                if colonna["fermate"]:
                    colonne.append(colonna)
            i = max(km + 1, fine)
    return colonne


def scarica_pdf(nome_file, url):
    os.makedirs(CARTELLA_PDF, exist_ok=True)
    percorso = os.path.join(CARTELLA_PDF, nome_file)
    if os.path.exists(percorso) and os.path.getsize(percorso) > 10000:
        return percorso
    print("  scarico " + nome_file)
    richiesta = urllib.request.Request(url, headers={"User-Agent": "MuoviBologna/1.0 (import SFM)"})
    with urllib.request.urlopen(richiesta, timeout=60) as risposta, open(percorso, "wb") as uscita:
        uscita.write(risposta.read())
    return percorso


def estrai(pdf, fermate, minimo, capolinea, obbligatorie=(), codici="treni"):
    """Restituisce {codice: [(fermata, minuti), ...]} dalle colonne IN TRENO."""
    colonne = estrai_colonne(testo_pdf(pdf), fermate)
    ammessi = set(SIMBOLI_TRENO)
    if codici == "tutti":
        ammessi |= SIMBOLI_BUS
    ordine = {nome: indice for indice, nome in enumerate(fermate)}
    risultato = {}
    for colonna in colonne:
        codice = colonna["codice"]
        if colonna["simbolo"] not in ammessi:
            continue
        if codici == "treni" and codice.startswith("B"):
            continue
        per_fermata = colonna["fermate"]
        if len(per_fermata) < minimo:
            continue
        presenti = {nome for nome, _ in per_fermata}
        if capolinea and not all(c in presenti for c in capolinea):
            continue
        if not all(f in presenti for f in obbligatorie):
            continue
        indici = [ordine[nome] for nome, _ in per_fermata]
        if indici != sorted(indici) and indici != sorted(indici, reverse=True):
            continue
        normalizzate = []
        precedente = -1
        valida = True
        for fermata, minuti in per_fermata:
            valore = minuti
            if precedente >= 0 and valore <= precedente:
                if precedente - valore >= 360:
                    valore += 1440
                else:
                    valida = False
                    break
            if valore <= precedente:
                valida = False
                break
            normalizzate.append((fermata, valore))
            precedente = valore
        if not valida or len(normalizzate) < minimo:
            continue
        risultato[codice] = normalizzate
    # Lo stesso orario può comparire due volte nella tabella con codici
    # diversi: per chi viaggia è la stessa corsa, quindi si tiene una volta.
    visti = set()
    puliti = {}
    for codice in sorted(risultato):
        firma = tuple(risultato[codice])
        if firma in visti:
            continue
        visti.add(firma)
        puliti[codice] = risultato[codice]
    return puliti


def polilinea(punti):
    uscita = ""
    lat_prec = lon_prec = 0
    for lat, lon in punti:
        lat_i = round(lat * 1e5)
        lon_i = round(lon * 1e5)
        # compressione Google polyline
        for valore in (lat_i - lat_prec, lon_i - lon_prec):
            v = ~(valore << 1) if valore < 0 else (valore << 1)
            while v >= 0x20:
                uscita += chr((0x20 | (v & 0x1F)) + 63)
                v >>= 5
            uscita += chr(v + 63)
        lat_prec, lon_prec = lat_i, lon_i
    return uscita


def forma_dritta(sequenza, coordinate):
    """Polilinea interpolata (un punto ogni ~400 m) tra le stazioni."""
    punti = []
    posizioni = []
    for indice, identificativo in enumerate(sequenza):
        lat, lon = coordinate[identificativo]
        if not punti:
            punti.append((lat, lon))
            posizioni.append(0)
            continue
        lat_prec, lon_prec = punti[-1]
        metri = math.hypot((lon - lon_prec) * 111320 * math.cos(math.radians(lat)), (lat - lat_prec) * 111320)
        passi = max(1, int(math.ceil(metri / 250)))
        for passo in range(1, passi + 1):
            punti.append((
                lat_prec + (lat - lat_prec) * passo / passi,
                lon_prec + (lon - lon_prec) * passo / passi,
            ))
        posizioni.append(len(punti) - 1)
    return polilinea(punti), posizioni


def indice_forme_per_sequenza(orari, tracciati):
    """Indice sequenza fermate -> prima forma esistente, come scripts/orfani.js."""
    mappa = {}
    forme = tracciati.get("forme") or []
    posizioni = tracciati.get("posizioni") or []
    fermate = orari.get("fermate") or []
    for indice in range(len(forme)):
        if indice >= len(posizioni):
            continue
        tabella = posizioni[indice]
        if not isinstance(tabella, list) or len(tabella) < 4 or len(tabella) % 2:
            continue
        ids = []
        valida = True
        for k in range(0, len(tabella), 2):
            pos = tabella[k]
            if not isinstance(pos, int) or isinstance(pos, bool) or pos < 0 or pos >= len(fermate):
                valida = False
                break
            ids.append(fermate[pos])
        if not valida:
            continue
        chiave = tuple(ids)
        if chiave not in mappa:
            mappa[chiave] = indice
    return mappa


def compatta_tracciati(tracciati):
    """Toglie forme e posizioni non usate da nessuna corsa e rimappa tracciati.corse."""
    forme = tracciati.get("forme") or []
    posizioni = tracciati.get("posizioni") or []
    corse = tracciati.get("corse") or []
    usate = sorted({
        indice for indice in corse
        if isinstance(indice, int) and not isinstance(indice, bool) and 0 <= indice < len(forme)
    })
    if len(usate) == len(forme) and len(posizioni) == len(forme):
        return 0
    mappa = {vecchio: nuovo for nuovo, vecchio in enumerate(usate)}
    tracciati["forme"] = [forme[i] for i in usate]
    tracciati["posizioni"] = [posizioni[i] if i < len(posizioni) else [] for i in usate]
    tracciati["corse"] = [
        mappa[indice] if isinstance(indice, int) and not isinstance(indice, bool) and indice in mappa else indice
        for indice in corse
    ]
    return len(forme) - len(usate)


def compatta_servizi(orari):
    """Toglie i servizi non usati da nessuna corsa e rimappa corse ed eccezioni."""
    servizi = orari.get("servizi") or []
    corse = orari.get("corse") or []
    usati = sorted({
        corsa[1] for corsa in corse
        if len(corsa) > 1 and isinstance(corsa[1], int) and not isinstance(corsa[1], bool)
        and 0 <= corsa[1] < len(servizi)
    })
    if len(usati) == len(servizi):
        return 0
    mappa = {vecchio: nuovo for nuovo, vecchio in enumerate(usati)}
    orari["servizi"] = [servizi[i] for i in usati]
    for corsa in corse:
        if len(corsa) > 1 and isinstance(corsa[1], int) and not isinstance(corsa[1], bool) and corsa[1] in mappa:
            corsa[1] = mappa[corsa[1]]
    eccezioni = orari.get("eccezioni")
    if isinstance(eccezioni, dict):
        for data in list(eccezioni.keys()):
            voce = eccezioni[data]
            if not isinstance(voce, dict):
                continue
            for tipo in ("a", "r"):
                if not isinstance(voce.get(tipo), list):
                    continue
                voce[tipo] = [
                    mappa[indice] for indice in voce[tipo]
                    if isinstance(indice, int) and not isinstance(indice, bool) and indice in mappa
                ]
            if not voce.get("a") and not voce.get("r"):
                del eccezioni[data]
    return len(servizi) - len(usati)


def aggiungi_fonte(voce, testo):
    """Aggiunge una fonte al campo senza ripeterla a ogni riesecuzione."""
    parti = [parte.strip() for parte in str(voce.get("fonte", "")).split(";") if parte.strip()]
    if testo not in parti:
        parti.append(testo)
    voce["fonte"] = "; ".join(parti)


def main():
    # La validità si legge dai PDF SFMBO in copertina: così l'import non si
    # blocca se SFMBO pubblica l'edizione nuova in ritardo e si aggiorna da
    # solo quando i PDF cambiano stagione.
    oggi = datetime.date.today()
    attuale = leggi_periodi().get("SFM")
    dichiarate = []
    for chiave in PDF:
        nome_pdf, url = PDF[chiave]
        percorso = scarica_pdf(nome_pdf, url)
        copertina = testo_pdf(percorso).split("\f")[0]
        dichiarate.append(estrai_validita(copertina))
    # Durante il cambio stagione SFMBO può pubblicare i PDF in date diverse
    # (per esempio S2B resta all'edizione estiva): vale la maggioranza dei PDF.
    dichiarato = periodo_dichiarato(dichiarate)
    periodo, aggiornato, origine, edizione = scegli_periodo(attuale, dichiarato, oggi)
    if not periodo:
        sys.exit("Errore: nessun periodo SFM valido in scripts/periodi-validita.json.")
    SERVIZIO = [127, int(periodo["inizio"]), int(periodo["fine"])]
    if aggiornato:
        aggiorna_periodo_sfm(periodo)
        print("  validità PDF    " + str(SERVIZIO[1]) + "–" + str(SERVIZIO[2]) + " (aggiornato scripts/periodi-validita.json)")
    elif edizione == "precedente":
        print("  validità PDF    " + str(dichiarato["inizio"]) + "–" + str(dichiarato["fine"]) +
              " (edizione precedente): uso " + str(SERVIZIO[1]) + "–" + str(SERVIZIO[2]) + " di scripts/periodi-validita.json")
    elif edizione == "corrente":
        print("  validità PDF    " + str(SERVIZIO[1]) + "–" + str(SERVIZIO[2]) + " (coerente)")
    else:
        print("  validità PDF    non riconosciuta: uso " + str(SERVIZIO[1]) + "–" + str(SERVIZIO[2]) +
              " di scripts/periodi-validita.json")
    fine = datetime.datetime.strptime(str(SERVIZIO[2]), "%Y%m%d").date()
    giorni = (fine - oggi).days
    if giorni < 0:
        print("ATTENZIONE: gli orari SFM sono scaduti il " + fine.isoformat() +
              ": le corse restano nel dataset ma l'app non le mostra finché non arriva un'edizione valida.")
    elif giorni <= 14:
        print("ATTENZIONE: gli orari SFM scadono tra " + str(giorni) + " giorni (" + fine.isoformat() + ").")

    with open(FILE_ORARI, encoding="utf-8") as file:
        orari = json.load(file)
    with open(FILE_TRACCIATI, encoding="utf-8") as file:
        tracciati = json.load(file)
    with open(FILE_FERMATE, encoding="utf-8") as file:
        fermate_file = json.load(file)
    with open(FILE_LINEE, encoding="utf-8") as file:
        linee_file = json.load(file)
    linee_file.setdefault("linee", {})

    tipi_linee = {configurazione["nome"]: configurazione["tipo"] for configurazione in LINEE}
    tipi_linee["S1A"] = 2
    for linea in orari["linee"]:
        if linea and linea[0] in tipi_linee:
            linea[1] = tipi_linee[linea[0]]

    def fermate_della_corsa(corsa):
        fermate_corsa = [orari["fermate"][corsa[2]]]
        indice = corsa[2]
        for k in range(4, len(corsa), 2):
            indice += corsa[k]
            fermate_corsa.append(orari["fermate"][indice])
        return fermate_corsa

    nomi = {linea["nome"] for linea in LINEE}
    vecchie = {i for i, linea in enumerate(orari["linee"]) if linea and linea[0] in nomi}
    indici_s1a = {i for i, linea in enumerate(orari["linee"]) if linea and linea[0] == "S1A"}

    # Il GTFS nazionale aveva già alcune corse Bologna–Porretta sotto REG/RV:
    # ora la fonte ufficiale è il PDF SFMBO. Si tolgono quei doppioni, così il
    # percorso mostra S1A e non due orari identici con etichette diverse.
    sostituite = set()
    for i, corsa in enumerate(orari["corse"]):
        if corsa[0] in vecchie:
            continue
        nome_linea = orari["linee"][corsa[0]][0] if corsa[0] < len(orari["linee"]) else ""
        if nome_linea not in ("REG", "RV"):
            continue
        fermate_corsa = fermate_della_corsa(corsa)
        if "TRN037" in fermate_corsa and "TRN001" in fermate_corsa:
            sostituite.add(i)

    # Le corse S1A Bologna–Porretta arrivano da scripts/aggiungi-s1.js (parser
    # del PDF S1 completo): qui si tiene quella linea e si rifà solo il ramo
    # Pianoro, tolto prima di riaggiungerlo.
    ramo_pianoro = {
        i for i, corsa in enumerate(orari["corse"])
        if corsa[0] in indici_s1a and "TRN037" not in fermate_della_corsa(corsa)
    }
    da_togliere = sostituite | ramo_pianoro | {
        i for i, corsa in enumerate(orari["corse"]) if corsa[0] in vecchie
    }

    if da_togliere:
        # Riesecuzione: toglie le corse SFM già importate, il solo ramo Pianoro
        # di S1A e i doppioni S1 del GTFS nazionale, lasciando intatto il resto.
        tenute = [i for i in range(len(orari["corse"])) if i not in da_togliere]
        orari["corse"] = [orari["corse"][i] for i in tenute]
        tracciati["corse"] = [tracciati["corse"][i] for i in tenute]

    indice_fermata = {identificativo: i for i, identificativo in enumerate(orari["fermate"])}
    coordinate = {}
    esistenti = {f["id"] for f in fermate_file["fermate"]}
    for nome, (identificativo, etichetta, lat, lon) in STAZIONI.items():
        if identificativo not in esistenti:
            fermate_file["fermate"].append({
                "id": identificativo, "nome": etichetta, "tipo": "treno", "zona": "500", "lat": lat, "lon": lon,
            })
            esistenti.add(identificativo)
        if identificativo not in indice_fermata:
            indice_fermata[identificativo] = len(orari["fermate"])
            orari["fermate"].append(identificativo)
        esistente = next((f for f in fermate_file["fermate"] if f["id"] == identificativo), None)
        coordinate[identificativo] = (esistente["lat"], esistente["lon"]) if esistente else (lat, lon)

    if SERVIZIO not in orari["servizi"]:
        orari["servizi"].append(SERVIZIO)
    indice_servizio = orari["servizi"].index(SERVIZIO)

    forme_per_sequenza = indice_forme_per_sequenza(orari, tracciati)
    nuove_corse = []
    nuove_forme = []
    nuove_posizioni = []
    nuove_linee = []
    conteggi = {}

    def aggiungi_corsa(nome_linea, tipo, sequenza, tempi):
        identificativi = [STAZIONI[f][0] for f, _ in sequenza]
        if len(set(identificativi)) != len(identificativi):
            return False
        if len(identificativi) < 2:
            return False
        indice_linea = next(
            (i for i, linea in enumerate(orari["linee"]) if linea and linea[0] == nome_linea),
            None,
        )
        if indice_linea is None:
            if nome_linea not in nuove_linee:
                nuove_linee.append(nome_linea)
                conteggi[nome_linea] = 0
            indice_linea = len(orari["linee"]) + nuove_linee.index(nome_linea)
        chiave = tuple(identificativi)
        if chiave not in forme_per_sequenza:
            forma, posizioni = forma_dritta(identificativi, coordinate)
            forme_per_sequenza[chiave] = len(tracciati["forme"]) + len(nuove_forme)
            nuove_forme.append(forma)
            tabella = []
            for fermata, posizione in zip(identificativi, posizioni):
                tabella.extend([indice_fermata[fermata], posizione])
            nuove_posizioni.append(tabella)
        corsa = [indice_linea, indice_servizio, indice_fermata[identificativi[0]], tempi[0] * 60]
        for i in range(1, len(identificativi)):
            corsa.extend([
                indice_fermata[identificativi[i]] - indice_fermata[identificativi[i - 1]],
                (tempi[i] - tempi[i - 1]) * 60,
            ])
        nuove_corse.append(corsa)
        conteggi[nome_linea] = conteggi.get(nome_linea, 0) + 1
        return True

    for configurazione in LINEE:
        nome_pdf, url = PDF[configurazione["pdf"]]
        percorso = scarica_pdf(nome_pdf, url)
        corse = estrai(
            percorso,
            configurazione["fermate"],
            configurazione["minimo"],
            configurazione["capolinea"],
            configurazione.get("obbligatorie", ()),
            configurazione.get("codici", "treni"),
        )
        for codice in sorted(corse):
            sequenza = corse[codice]
            # La sequenza deve rispettare l'ordine canonico della linea: se il
            # PDF ha un nome ambiguo, la corsa viene scartata invece di essere
            # disegnata fuori percorso.
            ordine = {f: i for i, f in enumerate(configurazione["fermate"])}
            indici = [ordine[f] for f, _ in sequenza]
            if indici != sorted(indici) and indici != sorted(indici, reverse=True):
                continue
            aggiungi_corsa(configurazione["nome"], configurazione["tipo"], sequenza, [t for _, t in sequenza])
        print("  " + configurazione["nome"] + ": " + str(conteggi.get(configurazione["nome"], 0)) + " corse")

    # S1A ha anche il ramo Pianoro: le corse S1B che passano da Pianoro vengono
    # accorciate lì, così la linea S1A copre entrambi i rami senza inventare
    # coincidenze che il PDF non riporta.
    percorso_s1b = os.path.join(CARTELLA_PDF, PDF["S1B"][0])
    if os.path.exists(percorso_s1b):
        corse_s1b = estrai(
            percorso_s1b,
            [f for f in LINEA_S1B_FERMATE],
            9,
            ("Bologna Centrale", "S.Benedetto S.-C.P."),
        )
        viste_pianoro = set()
        for codice in sorted(corse_s1b):
            sequenza = corse_s1b[codice]
            nomi_sequenza = [f for f, _ in sequenza]
            if "Pianoro" not in nomi_sequenza or "Bologna Centrale" not in nomi_sequenza:
                continue
            i_bologna = nomi_sequenza.index("Bologna Centrale")
            i_pianoro = nomi_sequenza.index("Pianoro")
            if i_bologna < i_pianoro:
                ramo = sequenza[i_bologna:i_pianoro + 1]
            else:
                ramo = sequenza[i_pianoro:i_bologna + 1]
            if len(ramo) < 2:
                continue
            firma = tuple(ramo)
            if firma in viste_pianoro:
                continue
            viste_pianoro.add(firma)
            aggiungi_corsa("S1A", 2, ramo, [t for _, t in ramo])
        print("  S1A (ramo Pianoro): " + str(conteggi.get("S1A", 0)) + " corse")

    # Le linee S2B sono bus sostitutivi: restano tipo 3, non vengono presentate
    # come treni. Le altre sono tipo 2.
    for nome in nuove_linee:
        orari["linee"].append([nome, 3 if nome == "S2B" else 2])

    orari["corse"].extend(nuove_corse)

    # `nuove_corse` non porta con sé l'indice forma: lo si ricava dalla
    # sequenza compressa, che è l'unica informazione salvata.
    for corsa in nuove_corse:
        fermate_corsa = [orari["fermate"][corsa[2]]]
        indice = corsa[2]
        for k in range(4, len(corsa), 2):
            indice += corsa[k]
            fermate_corsa.append(orari["fermate"][indice])
        chiave = tuple(fermate_corsa)
        tracciati["corse"].append(forme_per_sequenza.get(chiave, -1))

    tracciati["forme"].extend(nuove_forme)
    tracciati["posizioni"].extend(nuove_posizioni)

    servizi_rimossi = compatta_servizi(orari)
    forme_rimosse = compatta_tracciati(tracciati)
    if len(tracciati["corse"]) != len(orari["corse"]):
        sys.exit("Errore: orari.corse e tracciati.corse non allineati dopo il rerun SFM.")

    # Indice fermata -> linee, per la ricerca e la scheda della fermata.
    per_fermata = {identificativo: set(elenco) for identificativo, elenco in linee_file.get("linee", {}).items()}
    nomi_aggiornati = set(nuove_linee) | {"S1A"}
    nomi_linea_per_indice = {i: linea[0] for i, linea in enumerate(orari["linee"]) if linea}
    for corsa in orari["corse"]:
        nome_linea = nomi_linea_per_indice.get(corsa[0])
        if nome_linea not in nomi_aggiornati:
            continue
        indice = corsa[2]
        per_fermata.setdefault(orari["fermate"][indice], set()).add(nome_linea)
        for k in range(4, len(corsa), 2):
            indice += corsa[k]
            per_fermata.setdefault(orari["fermate"][indice], set()).add(nome_linea)
    for identificativo, elenco in list(per_fermata.items()):
        linee_file["linee"][identificativo] = sorted(elenco)

    orari["aggiornato"] = datetime.date.today().isoformat()
    tracciati["aggiornato"] = orari["aggiornato"]
    fermate_file["aggiornato"] = orari["aggiornato"]
    aggiungi_fonte(fermate_file, "orari SFMBO (PDF ufficiali)")
    linee_file["aggiornato"] = orari["aggiornato"]
    aggiungi_fonte(linee_file, "linee SFM aggiunte dai PDF SFMBO")

    for percorso, valore, indentato in (
        (FILE_ORARI, orari, False),
        (FILE_TRACCIATI, tracciati, False),
        (FILE_FERMATE, fermate_file, True),
        (FILE_LINEE, linee_file, True),
    ):
        if indentato:
            testo = json.dumps(valore, ensure_ascii=False, indent=2)
            with open(percorso, "rb") as file:
                if b"\r\n" in file.read(200):
                    testo = testo.replace("\n", "\r\n")
            with open(percorso, "w", encoding="utf-8", newline="") as file:
                file.write(testo)
        else:
            with open(percorso, "w", encoding="utf-8") as file:
                json.dump(valore, file, ensure_ascii=False, separators=(",", ":"))
    with open(FILE_ORARI, "rb") as file:
        with gzip.open(FILE_ORARI + ".gz", "wb", compresslevel=9) as uscita:
            uscita.write(file.read())
    with open(FILE_TRACCIATI, "rb") as file:
        with gzip.open(FILE_TRACCIATI + ".gz", "wb", compresslevel=9) as uscita:
            uscita.write(file.read())

    print("Aggiunte " + str(len(nuove_corse)) + " corse SFM, " + str(len(nuove_forme)) + " forme, " + str(len(nuove_linee)) + " linee.")
    if forme_rimosse or servizi_rimossi:
        print("Rimosse " + str(forme_rimosse) + " forme/posizioni orfane, " + str(servizi_rimossi) + " servizi orfani.")


LINEA_S1B_FERMATE = [
    "Bologna Centrale", "Bologna S. Vitale", "Bologna Mazzini", "Bologna S. Ruffillo",
    "Rastignano", "Musiano-Pian di M.", "Pianoro", "Monzuno-Vado", "Grizzana",
    "S.Benedetto S.-C.P.",
]

if __name__ == "__main__":
    main()
