#!/usr/bin/env python3
"""Check dimensions, PNG encoding, alpha, and sRGB profile for final exports."""

from pathlib import Path
import struct
import subprocess
import sys

BASE = Path(__file__).resolve().parents[1]
EXPECTED = {
    "Final/iPhone/en-US": (1206, 2622, 8),
    "Final/iPhone/Pickleball/en-US": (1206, 2622, 2),
    "Final/iPad/en-US": (2064, 2752, 3),
    "Final/iPhone/Community/Tennis/en-US": (1206, 2622, 2),
    "Final/iPhone/Community/Pickleball/en-US": (1206, 2622, 1),
    "Final/iPad/Community/Tennis/en-US": (2064, 2752, 2),
    "Final/iPad/Community/Pickleball/en-US": (2064, 2752, 1),
    "Final/OtherSupportedDevices/iPhone-Duo/Outer/en-US": (1398, 2034, 4),
    "Final/OtherSupportedDevices/iPhone-Duo/Inner/en-US": (2007, 2853, 4),
    "CreativeAssets/Header": (3840, 1646, 1),
    "CreativeAssets/SearchResults": None,
    "CreativeAssets/Universal": (5244, 2950, 1),
}

failures = []
for relative, spec in EXPECTED.items():
    files = sorted((BASE / relative).glob("*.png"))
    if not files:
        failures.append(f"{relative}: no PNG files")
        continue
    if spec and len(files) != spec[2]:
        failures.append(f"{relative}: expected {spec[2]} PNGs, found {len(files)}")
    for path in files:
        data = path.read_bytes()
        if data[:8] != b"\x89PNG\r\n\x1a\n":
            failures.append(f"{path.relative_to(BASE)}: invalid PNG signature")
            continue
        width, height, bit_depth, color_type = struct.unpack(">IIBB", data[16:26])
        if spec and (width, height) != spec[:2]:
            failures.append(f"{path.relative_to(BASE)}: {width}x{height}, expected {spec[0]}x{spec[1]}")
        if relative == "CreativeAssets/SearchResults" and (width, height) not in {(1920, 1280), (3840, 2560)}:
            failures.append(f"{path.relative_to(BASE)}: unsupported Search Results size {width}x{height}")
        if bit_depth != 8 or color_type != 2:
            failures.append(f"{path.relative_to(BASE)}: alpha or unsupported PNG color type {color_type}")
        details = subprocess.run(
            ["sips", "-g", "profile", str(path)], check=True, capture_output=True, text=True
        ).stdout
        if "sRGB IEC61966-2.1" not in details:
            failures.append(f"{path.relative_to(BASE)}: missing embedded sRGB profile")

if failures:
    print("Export validation failed:")
    print("\n".join(f"- {item}" for item in failures))
    sys.exit(1)
print("Export validation passed: final PNG sizes, RGB/no-alpha encoding, and embedded sRGB profile.")
