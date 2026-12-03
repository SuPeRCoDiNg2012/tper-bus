#!/usr/bin/env python3
"""Genera le risorse Android dai PNG già usati dalla PWA.

Uso, dalla cartella del progetto Android:
    python scripts/genera-asset-android.py

Richiede Pillow (PIL), già presente nell'ambiente di sviluppo.
"""
from pathlib import Path
import sys

from PIL import Image, ImageDraw

RADICE = Path(__file__).resolve().parent.parent
SORGENTE = RADICE.parent / "icons"
RISORSE = RADICE / "android" / "app" / "src" / "main" / "res"

DENSITA = {
    "mdpi": 48,
    "hdpi": 72,
    "xhdpi": 96,
    "xxhdpi": 144,
    "xxxhdpi": 192,
}

# Il foreground adattivo è 108 dp; il marchio sta nella zona sicura centrale.
FOREGROUND = {
    "mdpi": 108,
    "hdpi": 162,
    "xhdpi": 216,
    "xxhdpi": 324,
    "xxxhdpi": 432,
}


def icona_arrotondata(sorgente: Image.Image, lato: int) -> Image.Image:
    icona = sorgente.resize((lato, lato), Image.Resampling.LANCZOS).convert("RGBA")
    maschera = Image.new("L", (lato, lato), 0)
    ImageDraw.Draw(maschera).ellipse((0, 0, lato - 1, lato - 1), fill=255)
    icona.putalpha(maschera)
    return icona


def main() -> int:
    icona = Image.open(SORGENTE / "icon-512.png").convert("RGBA")
    for densita, lato in DENSITA.items():
        cartella = RISORSE / ("mipmap-" + densita)
        cartella.mkdir(parents=True, exist_ok=True)
        icona.resize((lato, lato), Image.Resampling.LANCZOS).save(cartella / "ic_launcher.png")
        icona_arrotondata(icona, lato).save(cartella / "ic_launcher_round.png")

        fg_lato = FOREGROUND[densita]
        foreground = Image.new("RGBA", (fg_lato, fg_lato), (0, 0, 0, 0))
        marchio_lato = int(fg_lato * 0.64)
        marchio = icona.resize((marchio_lato, marchio_lato), Image.Resampling.LANCZOS)
        offset = (fg_lato - marchio_lato) // 2
        foreground.alpha_composite(marchio, (offset, offset))
        foreground.save(cartella / "ic_launcher_foreground.png")

    # Splash: sfondo bianco e marchio centrato, senza testo (il testo è già
    # nella UI e non deve essere tradotto nella risorsa nativa).
    for percorso in sorted(RISORSE.glob("drawable*/*splash*.png")):
        with Image.open(percorso) as originale:
            larghezza, altezza = originale.size
        sfondo = Image.new("RGBA", (larghezza, altezza), (255, 255, 255, 255))
        lato = max(48, int(min(larghezza, altezza) * 0.24))
        marchio = icona.resize((lato, lato), Image.Resampling.LANCZOS)
        sfondo.alpha_composite(marchio, ((larghezza - lato) // 2, (altezza - lato) // 2))
        sfondo.convert("RGB").save(percorso)
    print("Icone e splash Android rigenerati da", SORGENTE)
    return 0


if __name__ == "__main__":
    sys.exit(main())
