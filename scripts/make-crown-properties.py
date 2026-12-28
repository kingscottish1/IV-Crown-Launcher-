#!/usr/bin/env python3
"""Generate crown-properties-catalog.json from Crown Places locations.

Reads mods/Kerosene/locations.txt (id|x|y|z|region|district|category|flags|name|...)
and emits the purchasable subset (businesses, shops, food & drink,
homes & apartments) with deterministic prices:

  price = base(category) log-interpolated by blake2b(id+name),
          scaled by a region multiplier, rounded to the nearest 1000.

Same input always produces the same catalog. The Crown launcher
embeds the output (include_str!) for its Properties registry; the
future ViceHook plugin reads the same file for in-game prompts.
"""
import hashlib
import json
import pathlib

ROOT = pathlib.Path(__file__).resolve().parent.parent
SRC = ROOT / "mods" / "Kerosene" / "locations.txt"
OUT = ROOT / "crown-properties-catalog.json"

RANGES = {
    "Homes & Apartments": (120_000, 2_500_000),
    "Businesses & Other": (150_000, 6_000_000),
    "Shops": (60_000, 900_000),
    "Food & Drink": (80_000, 1_500_000),
}
REGION_MULT = {
    "Vice City": 1.4,
    "Vice Beach": 1.2,
    "Port Gellhorn": 0.8,
    "Ambrosia": 0.7,
    "Hamlet": 0.6,
    "Lummox County": 0.75,
    "Leonida (unspecified)": 0.9,
}


def price_for(pid: str, name: str, category: str, region: str) -> int:
    lo, hi = RANGES[category]
    digest = hashlib.blake2b(f"{pid}{name}".encode(), digest_size=8).digest()
    frac = int.from_bytes(digest, "little") / float(1 << 64)
    raw = lo * ((hi / lo) ** frac) * REGION_MULT.get(region, 1.0)
    return max(5_000, int(round(raw / 1000.0)) * 1000)


def main() -> None:
    props = []
    seen_ids = set()  # locations.txt contains a few identical duplicate lines
    for line in SRC.read_text(encoding="utf-8", errors="replace").splitlines():
        line = line.strip()
        if not line or line.startswith("#"):
            continue
        parts = line.split("|")
        if len(parts) < 9:
            continue
        pid, xs, ys, zs = parts[0].strip(), parts[1], parts[2], parts[3]
        region, district = parts[4].strip(), parts[5].strip()
        category, name = parts[6].strip(), parts[8].strip()
        if category not in RANGES or not name:
            continue
        if pid in seen_ids:
            continue
        seen_ids.add(pid)
        try:
            x, y, z = float(xs), float(ys), float(zs)
        except ValueError:
            continue
        props.append(
            {
                "id": pid,
                "name": name,
                "category": category,
                "district": district,
                "region": region,
                "price": price_for(pid, name, category, region),
                "x": x,
                "y": y,
                "z": z,
            }
        )
    props.sort(key=lambda p: (p["category"], p["name"].lower(), p["id"]))
    catalog = {"version": 1, "currency": "USD", "properties": props}
    OUT.write_text(json.dumps(catalog, indent=1) + "\n", encoding="utf-8")
    by_cat = {}
    for p in props:
        by_cat[p["category"]] = by_cat.get(p["category"], 0) + 1
    print(f"wrote {OUT.name}: {len(props)} properties")
    for cat in sorted(by_cat):
        print(f"  {by_cat[cat]:4d}  {cat}")


if __name__ == "__main__":
    main()
