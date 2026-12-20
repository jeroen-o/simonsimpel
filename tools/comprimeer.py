"""Verkleint PNG's ter plekke naar een palet van 256 kleuren (ongeveer 90% kleiner).
Gebruik: python3 tools/comprimeer.py bestand.png [bestand2.png ...]"""
import sys
from PIL import Image

for pad in sys.argv[1:]:
    beeld = Image.open(pad)
    if beeld.mode == "P":
        continue  # al verkleind
    beeld.convert("RGB").quantize(256, method=Image.Quantize.MEDIANCUT,
                                  dither=Image.Dither.FLOYDSTEINBERG).save(pad, optimize=True)
