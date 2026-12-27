#!/usr/bin/env python3
"""Sincroniza las salidas de bcb_scraper.py (knowledge/data/api/) hacia el bundle ODKN.

Copia los CSV canónicos a knowledge/data/ y knowledge/data/sectores/ (garantizando
UTF-8 sin BOM y saltos de línea LF), actualiza bytes/rows/columns/hash y rango
temporal en knowledge/datapackage.json, y refresca los digest sha256/byte_size en
el frontmatter x-odkn de los conceptos afectados sin mutar verified[] (ADR D10/D14).
"""

from __future__ import annotations

import argparse
import csv
import hashlib
import json
import re
from pathlib import Path

import yaml

KNOWLEDGE = Path(__file__).resolve().parents[3]
API_DIR = KNOWLEDGE / "data" / "api"


def sha256_path(path: Path) -> str:
    return hashlib.sha256(path.read_bytes()).hexdigest()


def copy_clean_csv(src: Path, dst: Path) -> bool:
    raw = src.read_bytes()
    if raw.startswith(b"\xef\xbb\xbf"):
        raw = raw[3:]
    if b"\r\n" in raw:
        raw = raw.replace(b"\r\n", b"\n")
    dst.parent.mkdir(parents=True, exist_ok=True)
    if dst.exists() and dst.read_bytes() == raw:
        return False
    dst.write_bytes(raw)
    return True


def csv_shape(path: Path) -> tuple[int, int, str | None]:
    with path.open("r", encoding="utf-8", newline="") as fh:
        reader = csv.reader(fh)
        header = next(reader, [])
        fecha_idx = header.index("fecha_iso") if "fecha_iso" in header else -1
        rows = 0
        max_date: str | None = None
        for row in reader:
            rows += 1
            if fecha_idx >= 0 and fecha_idx < len(row):
                d = row[fecha_idx].strip()
                if d and (max_date is None or d > max_date):
                    max_date = d
        return rows, len(header), max_date


def sync_csvs(api_dir: Path, bundle_dir: Path) -> int:
    changed = 0
    for name in ("series_long.csv", "series_wide.csv", "kpis_long.csv"):
        src = api_dir / name
        if src.is_file():
            if copy_clean_csv(src, bundle_dir / "data" / name):
                changed += 1
    csv_dir = api_dir / "csv"
    if csv_dir.is_dir():
        for src in sorted(csv_dir.glob("*.csv")):
            if copy_clean_csv(src, bundle_dir / "data" / "sectores" / src.name):
                changed += 1
    return changed


def refresh_datapackage(bundle_dir: Path) -> str | None:
    dp_path = bundle_dir / "datapackage.json"
    dp = json.loads(dp_path.read_text(encoding="utf-8"))
    latest_date: str | None = None

    for res in dp.get("resources", []):
        fp = bundle_dir / res["path"]
        if not fp.is_file():
            continue
        res["bytes"] = fp.stat().st_size
        res["hash"] = f"sha256:{sha256_path(fp)}"
        if fp.suffix == ".csv" and not res["name"].startswith("familia_"):
            rows, cols, max_d = csv_shape(fp)
            res["rows"] = rows
            res["columns"] = cols
            if res["name"] == "series_long" and max_d:
                latest_date = max_d

    if latest_date and isinstance(dp.get("temporal"), dict):
        dp["temporal"]["end"] = f"{latest_date}T00:00:00Z"

    dp_path.write_text(
        json.dumps(dp, indent=2, ensure_ascii=False) + "\n",
        encoding="utf-8",
        newline="\n",
    )
    return latest_date


def refresh_concepts(bundle_dir: Path, latest_date: str | None) -> int:
    updated = 0
    for md in sorted(bundle_dir.rglob("*.md")):
        if any(part.startswith(".") for part in md.relative_to(bundle_dir).parts):
            continue
        if md.name in ("index.md", "log.md"):
            continue
        text = md.read_text(encoding="utf-8")
        if not text.startswith("---\n"):
            continue
        _, fm_raw, body = text.split("---\n", 2)
        fm = yaml.load(fm_raw, Loader=yaml.BaseLoader)
        if not isinstance(fm, dict):
            continue

        dirty = False
        xodkn = fm.get("x-odkn")
        if isinstance(xodkn, dict):
            for sec in ("metadata", "contracts", "distributions", "lineage", "relations"):
                items = xodkn.get(sec)
                if not isinstance(items, list):
                    continue
                for item in items:
                    if not isinstance(item, dict):
                        continue
                    p = item.get("path")
                    if isinstance(p, str) and p.startswith("/"):
                        fp = bundle_dir / p.lstrip("/")
                        if fp.is_file():
                            if "sha256" in item:
                                h = sha256_path(fp)
                                if item["sha256"] != h:
                                    item["sha256"] = h
                                    dirty = True
                            if "byte_size" in item:
                                sz = fp.stat().st_size
                                cur = int(item["byte_size"]) if str(item["byte_size"]).isdigit() else None
                                item["byte_size"] = sz
                                if cur != sz:
                                    dirty = True

            if (
                latest_date
                and md.relative_to(bundle_dir).as_posix() == "datasets/estadisticas_semanales_bcb.md"
                and isinstance(xodkn.get("coverage"), dict)
                and isinstance(xodkn["coverage"].get("temporal"), dict)
                and xodkn["coverage"]["temporal"].get("end") != latest_date
            ):
                xodkn["coverage"]["temporal"]["end"] = latest_date
                dirty = True

        new_body = body
        res_path = fm.get("resource", "")
        if isinstance(res_path, str) and res_path.startswith("/") and "#" not in res_path:
            fp = bundle_dir / res_path.lstrip("/")
            if fp.is_file():
                h = sha256_path(fp)
                sz = fp.stat().st_size
                sz_fmt = f"{sz:,}".replace(",", ".")
                new_body = re.sub(r"SHA-256: `sha256:[0-9a-f]{64}`", f"SHA-256: `sha256:{h}`", new_body)
                new_body = re.sub(r"\* Tamaño: \*\*[0-9.]+ bytes\*\*", f"* Tamaño: **{sz_fmt} bytes**", new_body)
        if new_body != body:
            dirty = True

        if dirty:
            dumped = yaml.safe_dump(
                fm,
                sort_keys=False,
                allow_unicode=True,
                width=120,
                default_flow_style=False,
            )
            md.write_text(f"---\n{dumped}---\n{new_body}", encoding="utf-8", newline="\n")
            updated += 1
    return updated


def main() -> int:
    ap = argparse.ArgumentParser(description=__doc__)
    ap.add_argument("--api-dir", type=Path, default=API_DIR)
    ap.add_argument("--bundle", type=Path, default=KNOWLEDGE)
    args = ap.parse_args()

    changed_csvs = sync_csvs(args.api_dir, args.bundle)
    latest_date = refresh_datapackage(args.bundle)
    updated_mds = refresh_concepts(args.bundle, latest_date)
    print(
        f"[sync_api_to_bundle] csvs_changed={changed_csvs} updated_concepts={updated_mds} latest_date={latest_date}"
    )
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
