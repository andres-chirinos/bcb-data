#!/usr/bin/env python3
"""Sincroniza las salidas de bcb_scraper.py (knowledge/data/api/) hacia el bundle ODKN.

Copia los CSV canónicos a knowledge/data/ y knowledge/data/sectores/ (garantizando
UTF-8 sin BOM y saltos de línea LF, y podando sectores obsoletos), actualiza
bytes/rows/columns/hash, rango temporal y hashes de scripts en knowledge/datapackage.json,
refresca los metadatos x-odkn (sha256, byte_size, coverage.temporal, sources[].last_modified),
y mantiene sincronizados los conteos y tablas en knowledge/index.md, datasets/,
resources/, sectors/, references/fuentes.md y pipeline/ sin mutar verified[] (ADR D10/D14).
"""

from __future__ import annotations

import argparse
import csv
import hashlib
import json
import re
import sys
import unicodedata
from collections import defaultdict
from datetime import date
from pathlib import Path
from typing import Any

import yaml

KNOWLEDGE = Path(__file__).resolve().parents[3]
API_DIR = KNOWLEDGE / "data" / "api"
BCB_API_SOURCE_IDS = {"panel-bcb", "api-bcb"}


class _NoDateSafeLoader(yaml.SafeLoader):
    """SafeLoader que conserva fechas ISO como cadenas (requerido por ODKN)."""


_NoDateSafeLoader.yaml_implicit_resolvers = {
    k: [(tag, regexp) for tag, regexp in v if tag != "tag:yaml.org,2002:timestamp"]
    for k, v in yaml.SafeLoader.yaml_implicit_resolvers.items()
}


def load_yaml_preserve_dates(raw: str) -> Any:
    return yaml.load(raw, Loader=_NoDateSafeLoader)


def sha256_path(path: Path) -> str:
    return hashlib.sha256(path.read_bytes()).hexdigest()


def fmt_int(value: int) -> str:
    return f"{value:,}".replace(",", ".")


def slugify(text: str, maxlen: int = 60) -> str:
    text = unicodedata.normalize("NFKD", text or "")
    text = "".join(ch for ch in text if not unicodedata.combining(ch))
    text = re.sub(r"[^0-9A-Za-z]+", "_", text).strip("_").lower()
    return (text or "sin_nombre")[:maxlen].strip("_") or "sin_nombre"


def iso_to_dmy(iso_str: str) -> str:
    try:
        d = date.fromisoformat(iso_str)
        return f"{d.day}/{d.month}/{d.year}"
    except ValueError:
        return iso_str


def plural_es(n: int, singular: str, plural: str) -> str:
    return f"{n} {singular if n == 1 else plural}"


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


def csv_shape(path: Path) -> tuple[int, int, str | None, str | None]:
    with path.open("r", encoding="utf-8", newline="") as fh:
        reader = csv.reader(fh)
        header = next(reader, [])
        fecha_idx = header.index("fecha_iso") if "fecha_iso" in header else -1
        rows = 0
        min_date: str | None = None
        max_date: str | None = None
        for row in reader:
            rows += 1
            if 0 <= fecha_idx < len(row):
                d = row[fecha_idx].strip()
                if d:
                    if min_date is None or d < min_date:
                        min_date = d
                    if max_date is None or d > max_date:
                        max_date = d
        return rows, len(header), min_date, max_date


def sync_csvs(api_dir: Path, bundle_dir: Path) -> int:
    changed = 0
    for name in ("series_long.csv", "series_wide.csv", "kpis_long.csv"):
        src = api_dir / name
        if src.is_file() and copy_clean_csv(src, bundle_dir / "data" / name):
            changed += 1

    csv_dir = api_dir / "csv"
    sectores_dir = bundle_dir / "data" / "sectores"
    if csv_dir.is_dir():
        active_names: set[str] = set()
        for src in sorted(csv_dir.glob("*.csv")):
            active_names.add(src.name)
            if copy_clean_csv(src, sectores_dir / src.name):
                changed += 1
        if active_names and sectores_dir.is_dir():
            for existing in sorted(sectores_dir.glob("*.csv")):
                if existing.name not in active_names:
                    existing.unlink()
                    changed += 1
    return changed


def compute_api_stats(api_dir: Path, bundle_dir: Path) -> dict[str, Any]:
    series_path = bundle_dir / "data" / "series_long.csv"
    wide_path = bundle_dir / "data" / "series_wide.csv"
    kpis_path = bundle_dir / "data" / "kpis_long.csv"

    sectors_acc: dict[str, dict[str, Any]] = {}
    all_vars: set[str] = set()
    all_series: set[tuple[str, str, str]] = set()
    all_dates: set[str] = set()
    total_rows = 0

    with series_path.open("r", encoding="utf-8", newline="") as fh:
        for row in csv.DictReader(fh):
            total_rows += 1
            sec = row["sector"]
            var = row["variable"]
            mon = row["moneda"]
            d = row["fecha_iso"].strip()
            all_vars.add(var)
            all_series.add((sec, var, mon))
            if d:
                all_dates.add(d)
            slug = slugify(sec, 60)
            entry = sectors_acc.get(slug)
            if entry is None:
                entry = {
                    "slug": slug,
                    "name": sec,
                    "var_monedas": defaultdict(set),
                    "dates": set(),
                    "rows_long": 0,
                }
                sectors_acc[slug] = entry
            entry["var_monedas"][var].add(mon)
            if d:
                entry["dates"].add(d)
            entry["rows_long"] += 1

    wide_rows, wide_cols, _, _ = csv_shape(wide_path)
    kpis_rows, kpis_cols, _, _ = csv_shape(kpis_path)
    sorted_dates = sorted(all_dates)
    min_iso = sorted_dates[0] if sorted_dates else ""
    max_iso = sorted_dates[-1] if sorted_dates else ""

    actualizado_dmy = iso_to_dmy(max_iso)
    generated_at = ""
    manifest_path = api_dir / "manifest.json"
    if manifest_path.is_file():
        try:
            m = json.loads(manifest_path.read_text(encoding="utf-8"))
            act = (m.get("metadata") or {}).get("actualizado")
            if isinstance(act, str) and act.strip():
                actualizado_dmy = act.strip()
            gen = m.get("generated_at")
            if isinstance(gen, str) and gen.strip():
                generated_at = re.sub(r"\+00:00$", "Z", gen.strip())
        except (OSError, ValueError):
            pass

    sectors_out: dict[str, dict[str, Any]] = {}
    for slug, info in sectors_acc.items():
        s_dates = sorted(info["dates"])
        sec_csv = bundle_dir / "data" / "sectores" / f"{slug}.csv"
        rows_wide = csv_shape(sec_csv)[0] if sec_csv.is_file() else len(s_dates)
        var_list = [
            (var, sorted(monedas))
            for var, monedas in sorted(info["var_monedas"].items())
        ]
        sectors_out[slug] = {
            "slug": slug,
            "name": info["name"],
            "vars_count": len(var_list),
            "series_count": sum(len(ms) for _, ms in var_list),
            "rows_long": info["rows_long"],
            "rows_wide": rows_wide,
            "min_date": s_dates[0] if s_dates else "",
            "max_date": s_dates[-1] if s_dates else "",
            "variables": var_list,
        }

    return {
        "total_rows": total_rows,
        "total_sectors": len(sectors_out),
        "total_vars": len(all_vars),
        "total_series": len(all_series),
        "total_periods": len(sorted_dates),
        "min_date_iso": min_iso,
        "max_date_iso": max_iso,
        "min_date_dmy": iso_to_dmy(min_iso),
        "max_date_dmy": iso_to_dmy(max_iso),
        "actualizado_dmy": actualizado_dmy,
        "generated_at": generated_at,
        "wide_rows": wide_rows,
        "wide_cols": wide_cols,
        "kpis_rows": kpis_rows,
        "kpis_cols": kpis_cols,
        "sectors": sectors_out,
    }


def refresh_datapackage(bundle_dir: Path, stats: dict[str, Any]) -> bool:
    dp_path = bundle_dir / "datapackage.json"
    original_text = dp_path.read_text(encoding="utf-8")
    dp = json.loads(original_text)

    # Indexar scripts del pipeline para refrescar hashes de lineage.transformations
    script_hashes: dict[str, str] = {}
    scripts_root = bundle_dir / "pipeline" / "scripts"
    if scripts_root.is_dir():
        for py in scripts_root.rglob("*.py"):
            script_hashes[py.name] = f"sha256:{sha256_path(py)}"

    existing_sector_paths: set[str] = set()
    kept_resources: list[dict[str, Any]] = []
    for res in dp.get("resources", []):
        fp = bundle_dir / res["path"]
        if res["name"].startswith("sector_") and not fp.is_file():
            continue
        if fp.is_file():
            res["bytes"] = fp.stat().st_size
            res["hash"] = f"sha256:{sha256_path(fp)}"
            if fp.suffix == ".csv" and not res["name"].startswith("familia_"):
                rows, cols, _, _ = csv_shape(fp)
                res["rows"] = rows
                res["columns"] = cols
        if res["name"].startswith("sector_"):
            existing_sector_paths.add(res["path"])
        lineage = res.get("lineage")
        if isinstance(lineage, dict):
            for tr in lineage.get("transformations", []):
                if isinstance(tr, dict) and tr.get("tool") in script_hashes:
                    tr["hash"] = script_hashes[tr["tool"]]
        kept_resources.append(res)

    # Registrar cualquier CSV de sector nuevo agregado por el BCB
    sectores_dir = bundle_dir / "data" / "sectores"
    if sectores_dir.is_dir():
        insert_idx = max(
            (i for i, r in enumerate(kept_resources) if r["name"].startswith("sector_")),
            default=2,
        ) + 1
        for csv_fp in sorted(sectores_dir.glob("*.csv")):
            rel = csv_fp.relative_to(bundle_dir).as_posix()
            if rel in existing_sector_paths:
                continue
            rows, cols, _, _ = csv_shape(csv_fp)
            kept_resources.insert(
                insert_idx,
                {
                    "name": f"sector_{csv_fp.stem}",
                    "path": rel,
                    "format": "csv",
                    "mediatype": "text/csv",
                    "bytes": csv_fp.stat().st_size,
                    "hash": f"sha256:{sha256_path(csv_fp)}",
                    "rows": rows,
                    "columns": cols,
                },
            )
            insert_idx += 1

    dp["resources"] = kept_resources

    latest_date = stats.get("max_date_iso")
    if latest_date and isinstance(dp.get("temporal"), dict):
        dp["temporal"]["end"] = f"{latest_date}T00:00:00Z"

    new_text = json.dumps(dp, indent=2, ensure_ascii=False) + "\n"
    if new_text == original_text:
        return False
    dp_path.write_text(new_text, encoding="utf-8", newline="\n")
    return True


def _build_sector_table(variables: list[tuple[str, list[str]]]) -> str:
    lines = [
        "## Variables y denominaciones",
        "",
        "| Variable | Denominaciones | Series |",
        "| :--- | :--- | ---: |",
    ]
    for var, monedas in variables:
        mon_fmt = ", ".join(f"`{m}`" for m in monedas)
        lines.append(f"| {var} | {mon_fmt} | {len(monedas)} |")
    return "\n".join(lines)


def _refresh_sector_body(body: str, sec: dict[str, Any]) -> str:
    name = sec["name"]
    vars_txt = plural_es(sec["vars_count"], "variable", "variables")
    series_txt = plural_es(sec["series_count"], "serie", "series")
    rows_fmt = fmt_int(sec["rows_wide"])
    rows_txt = "1 fila" if sec["rows_wide"] == 1 else f"{rows_fmt} filas"

    title_repl = f"# {name}"
    new_body = re.sub(r"^# .+$", lambda _: title_repl, body, count=1, flags=re.MULTILINE)
    intro_repl = (
        f"Sector **{name}** del panel del BCB. Agrupa **{vars_txt}** y\n"
        f"**{series_txt}** (combinaciones variable × denominación). El CSV ancho del\n"
        f"sector contiene **{rows_txt}** de fechas."
    )
    new_body = re.sub(
        r"Sector \*\*[^*]+\*\* del panel del BCB\. Agrupa \*\*\d+ variables?\*\* y\s+"
        r"\*\*\d+ series?\*\* \(combinaciones variable × denominación\)\. El CSV ancho del\s+"
        r"sector contiene \*\*[0-9.]+ filas?\*\* de fechas\.",
        lambda _: intro_repl,
        new_body,
        count=1,
    )
    table_md = _build_sector_table(sec["variables"]) + "\n"
    new_body = re.sub(
        r"## Variables y denominaciones\n.*?(?=\n## )",
        lambda _: table_md,
        new_body,
        count=1,
        flags=re.DOTALL,
    )
    sql_comment_repl = f"-- Serie más reciente de {name}"
    new_body = re.sub(
        r"-- Serie más reciente de .+",
        lambda _: sql_comment_repl,
        new_body,
        count=1,
    )
    where_repl = f"WHERE sector = '{name}'"
    new_body = re.sub(
        r"WHERE sector = '[^']*'",
        lambda _: where_repl,
        new_body,
        count=1,
    )
    return new_body


def _refresh_dataset_api_body(body: str, stats: dict[str, Any]) -> str:
    p_fmt = fmt_int(stats["total_periods"])
    s_fmt = fmt_int(stats["total_series"])
    v_fmt = fmt_int(stats["total_vars"])
    matriz_repl = f"matriz de {p_fmt} filas por\n  {s_fmt} columnas de series"
    new_body = re.sub(
        r"matriz de [0-9.]+ filas por\s+[0-9.]+ columnas de series",
        lambda _: matriz_repl,
        body,
    )
    cobertura_repl = (
        f"Cobertura: **{stats['total_sectors']} sectores**, **{v_fmt} variables**,\n"
        f"**{s_fmt} series** y **{p_fmt} cortes temporales** entre {stats['min_date_dmy']} y\n"
        f"{stats['max_date_dmy']}. La fecha de actualización declarada por el BCB al momento de la\n"
        f"extracción fue **{stats['actualizado_dmy']}**."
    )
    new_body = re.sub(
        r"Cobertura: \*\*\d+ sectores\*\*, \*\*[0-9.]+ variables\*\*,\s+"
        r"\*\*[0-9.]+ series\*\* y \*\*[0-9.]+ (?:períodos|cortes temporales)\*\* entre [0-9/]+ y\s+"
        r"[0-9/]+\. La fecha de actualización declarada por el BCB al momento de la\s+"
        r"extracción fue \*\*[0-9/]+\*\*\.",
        lambda _: cobertura_repl,
        new_body,
    )
    return new_body


def _refresh_fuentes_body(body: str, stats: dict[str, Any]) -> str:
    new_body = body
    act_dmy = stats["actualizado_dmy"]
    new_body = re.sub(
        r"(\* \*\*Última actualización declarada por el BCB:\*\* )[0-9/]+",
        lambda m: f"{m.group(1)}{act_dmy}",
        new_body,
        count=1,
    )
    gen_at = stats.get("generated_at")
    if gen_at:
        new_body = re.sub(
            r"(\* \*\*Última extracción verificada:\*\* )\S+",
            lambda m: f"{m.group(1)}{gen_at}",
            new_body,
            count=1,
        )
    v_fmt = fmt_int(stats["total_vars"])
    s_fmt = fmt_int(stats["total_series"])
    p_fmt = fmt_int(stats["total_periods"])
    corte_repl = (
        f"(en el corte `{act_dmy}`: {stats['total_sectors']} sectores, {v_fmt} variables,\n"
        f"   {s_fmt} series y {p_fmt} cortes temporales)."
    )
    new_body = re.sub(
        r"\(en el corte `[0-9/]+`:\s+\d+ sectores,\s+[0-9.]+ variables,\s+"
        r"[0-9.]+ series y [0-9.]+ (?:períodos|cortes temporales)\)\.",
        lambda _: corte_repl,
        new_body,
        count=1,
    )
    new_body = re.sub(
        r"(`bcb_estadisticas`, actualizado al )[0-9/]+\.",
        lambda m: f"{m.group(1)}{act_dmy}.",
        new_body,
        count=1,
    )
    return new_body


def refresh_root_index(bundle_dir: Path, stats: dict[str, Any]) -> bool:
    idx_path = bundle_dir / "index.md"
    original = idx_path.read_text(encoding="utf-8")
    updated = original

    reune_repl = (
        f"Reúne {fmt_int(stats['total_series'])} series\n"
        f"({fmt_int(stats['total_vars'])} variables en {stats['total_sectors']} sectores) para\n"
        f"{fmt_int(stats['total_periods'])} cortes temporales entre el **{stats['min_date_dmy']}** y el **{stats['max_date_dmy']}**,\n"
        f"más {fmt_int(stats['kpis_rows'])} filas de indicadores (KPI)"
    )
    updated = re.sub(
        r"Reúne [0-9.]+ series\s+"
        r"\([0-9.]+ variables en \d+ sectores\) para\s+"
        r"[0-9.]+ (?:cortes mensuales|cortes temporales) entre el \*\*[0-9/]+\*\* y el \*\*[0-9/]+\*\*,\s+"
        r"más [0-9.]+ filas de indicadores \(KPI\)",
        lambda _: reune_repl,
        updated,
    )
    replacements = [
        (r"\| Sectores \| \d+ \|", f"| Sectores | {stats['total_sectors']} |"),
        (r"\| Variables \| [0-9.]+ \|", f"| Variables | {fmt_int(stats['total_vars'])} |"),
        (
            r"\| Series \(variable × moneda\) \| [0-9.]+ \|",
            f"| Series (variable × moneda) | {fmt_int(stats['total_series'])} |",
        ),
        (
            r"\| (?:Períodos mensuales|Cortes temporales \(anual/mensual/reciente\)) \| [0-9.]+ \|",
            f"| Cortes temporales (anual/mensual/reciente) | {fmt_int(stats['total_periods'])} |",
        ),
        (
            r"\| Filas en `series_long\.csv` \| [0-9.]+ \|",
            f"| Filas en `series_long.csv` | {fmt_int(stats['total_rows'])} |",
        ),
        (
            r"\| Filas en `kpis_long\.csv` \| [0-9.]+ \|",
            f"| Filas en `kpis_long.csv` | {fmt_int(stats['kpis_rows'])} |",
        ),
        (
            r"\| Rango temporal \| [0-9/]+ → [0-9/]+ \|",
            f"| Rango temporal | {stats['min_date_dmy']} → {stats['max_date_dmy']} |",
        ),
        (
            r"\| Última actualización BCB \| [0-9/]+ \|",
            f"| Última actualización BCB | {stats['actualizado_dmy']} |",
        ),
    ]
    for pat, repl in replacements:
        updated = re.sub(pat, lambda _, r=repl: r, updated)

    if updated == original:
        return False
    idx_path.write_text(updated, encoding="utf-8", newline="\n")
    return True


def refresh_sectors_index(bundle_dir: Path, stats: dict[str, Any]) -> bool:
    idx_path = bundle_dir / "sectors" / "index.md"
    if not idx_path.is_file():
        return False
    original = idx_path.read_text(encoding="utf-8")

    # Conservar el orden existente de sectores y omitir slugs sin archivo sectors/<slug>.md
    existing_slugs = re.findall(r"\(([a-z0-9_]+)\.md\)", original)
    ordered_slugs: list[str] = []
    missing_concepts: list[str] = []
    for s in existing_slugs:
        if s in stats["sectors"]:
            if (bundle_dir / "sectors" / f"{s}.md").is_file():
                ordered_slugs.append(s)
            else:
                missing_concepts.append(s)
    for s in sorted(stats["sectors"]):
        if s not in ordered_slugs and s not in missing_concepts:
            if (bundle_dir / "sectors" / f"{s}.md").is_file():
                ordered_slugs.append(s)
            else:
                missing_concepts.append(s)
    if missing_concepts:
        print(
            "[sync_api_to_bundle] AVISO: sectores sin archivo de concepto en "
            f"sectors/<slug>.md (omitidos de sectors/index.md): {', '.join(missing_concepts)}",
            file=sys.stderr,
        )

    lines = [
        "# Sectores",
        "",
        f"Los {len(ordered_slugs)} sectores publicados por el BCB, con sus variables y denominaciones.",
        "",
        "## Conceptos",
        "",
    ]
    for slug in ordered_slugs:
        sec = stats["sectors"][slug]
        v_txt = plural_es(sec["vars_count"], "variable", "variables")
        s_txt = plural_es(sec["series_count"], "serie", "series")
        lines.append(
            f"* [{sec['name']}]({slug}.md) - Sector '{sec['name']}' del panel de "
            f"Estadísticas Semanales del BCB con {v_txt} y {s_txt}."
        )
    new_text = "\n".join(lines) + "\n"
    if new_text == original:
        return False
    idx_path.write_text(new_text, encoding="utf-8", newline="\n")
    return True


def refresh_concepts(bundle_dir: Path, stats: dict[str, Any]) -> int:
    updated = 0
    latest_date = stats.get("max_date_iso")
    latest_ts = f"{latest_date}T00:00:00Z" if latest_date else None

    for md in sorted(bundle_dir.rglob("*.md")):
        rel = md.relative_to(bundle_dir)
        if any(part.startswith(".") for part in rel.parts):
            continue
        if md.name in ("index.md", "log.md"):
            continue
        text = md.read_text(encoding="utf-8")
        if not text.startswith("---\n"):
            continue
        _, fm_raw, body = text.split("---\n", 2)
        fm = load_yaml_preserve_dates(fm_raw)
        if not isinstance(fm, dict):
            continue

        rel_posix = rel.as_posix()
        dirty = False

        # Actualizar sources[].last_modified para fuentes del API BCB
        if latest_ts and isinstance(fm.get("sources"), list):
            for src in fm["sources"]:
                if (
                    isinstance(src, dict)
                    and src.get("id") in BCB_API_SOURCE_IDS
                    and src.get("last_modified") != latest_ts
                ):
                    src["last_modified"] = latest_ts
                    dirty = True

        xodkn = fm.get("x-odkn")
        if isinstance(xodkn, dict):
            for sec_key in ("metadata", "contracts", "distributions", "lineage", "relations"):
                items = xodkn.get(sec_key)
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
                                if item["byte_size"] != sz:
                                    item["byte_size"] = sz
                                    dirty = True

            if (
                latest_date
                and rel_posix == "datasets/estadisticas_semanales_bcb.md"
                and isinstance(xodkn.get("coverage"), dict)
                and isinstance(xodkn["coverage"].get("temporal"), dict)
                and xodkn["coverage"]["temporal"].get("end") != latest_date
            ):
                xodkn["coverage"]["temporal"]["end"] = latest_date
                dirty = True

        new_body = body

        # Conceptos de sectores
        if rel.parts[0] == "sectors" and rel.stem in stats["sectors"]:
            sec = stats["sectors"][rel.stem]
            v_txt = plural_es(sec["vars_count"], "variable", "variables")
            s_txt = plural_es(sec["series_count"], "serie", "series")
            expected_desc = (
                f"Sector '{sec['name']}' del panel de Estadísticas Semanales del BCB "
                f"con {v_txt} y {s_txt}."
            )
            if fm.get("title") != sec["name"]:
                fm["title"] = sec["name"]
                dirty = True
            if fm.get("description") != expected_desc:
                fm["description"] = expected_desc
                dirty = True
            if isinstance(xodkn, dict) and sec["min_date"] and sec["max_date"]:
                cov = xodkn.setdefault("coverage", {})
                if isinstance(cov, dict):
                    temp = cov.get("temporal")
                    desired_temp = {"start": sec["min_date"], "end": sec["max_date"]}
                    if temp != desired_temp:
                        cov["temporal"] = desired_temp
                        dirty = True
            new_body = _refresh_sector_body(new_body, sec)

        # Dataset principal del API y referencia de fuentes
        if rel_posix == "datasets/estadisticas_semanales_bcb.md":
            new_body = _refresh_dataset_api_body(new_body, stats)
        elif rel_posix == "references/fuentes.md":
            new_body = _refresh_fuentes_body(new_body, stats)

        # Recursos tabulares y scripts de pipeline (SHA-256, tamaño, filas, columnas)
        res_path = fm.get("resource", "")
        if isinstance(res_path, str) and res_path.startswith("/") and "#" not in res_path:
            fp = bundle_dir / res_path.lstrip("/")
            if fp.is_file():
                h = sha256_path(fp)
                sz = fp.stat().st_size
                sz_fmt = fmt_int(sz)
                new_body = re.sub(
                    r"SHA-256: `sha256:[0-9a-f]{64}`",
                    f"SHA-256: `sha256:{h}`",
                    new_body,
                )
                new_body = re.sub(
                    r"\* Tamaño: \*\*[0-9.]+ bytes\*\*",
                    f"* Tamaño: **{sz_fmt} bytes**",
                    new_body,
                )
                if fp.suffix == ".csv" and rel.parts[0] == "resources":
                    rows, cols, _, _ = csv_shape(fp)
                    new_body = re.sub(
                        r"\* Filas: \*\*[0-9.]+\*\*",
                        f"* Filas: **{fmt_int(rows)}**",
                        new_body,
                    )
                    if rel_posix == "resources/series_wide.md":
                        n_series = max(0, cols - 2)
                        new_body = re.sub(
                            r"\* Columnas: \*\*[0-9.]+\*\* \(2 de fecha \+ [0-9.]+ series\)",
                            f"* Columnas: **{fmt_int(cols)}** (2 de fecha + {fmt_int(n_series)} series)",
                            new_body,
                        )
                    else:
                        new_body = re.sub(
                            r"\* Columnas: \*\*[0-9.]+\*\*",
                            f"* Columnas: **{fmt_int(cols)}**",
                            new_body,
                        )
                    if rel_posix == "resources/series_long.md":
                        new_body = re.sub(
                            r"no todas cubren los [0-9.]+ (?:períodos|cortes temporales)",
                            f"no todas cubren los {fmt_int(stats['total_periods'])} cortes temporales",
                            new_body,
                        )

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

    if refresh_root_index(bundle_dir, stats):
        updated += 1
    if refresh_sectors_index(bundle_dir, stats):
        updated += 1
    return updated


def main() -> int:
    ap = argparse.ArgumentParser(description=__doc__)
    ap.add_argument("--api-dir", type=Path, default=API_DIR)
    ap.add_argument("--bundle", type=Path, default=KNOWLEDGE)
    args = ap.parse_args()

    changed_csvs = sync_csvs(args.api_dir, args.bundle)
    stats = compute_api_stats(args.api_dir, args.bundle)
    dp_changed = refresh_datapackage(args.bundle, stats)
    updated_mds = refresh_concepts(args.bundle, stats)
    print(
        f"[sync_api_to_bundle] csvs_changed={changed_csvs} datapackage_changed={dp_changed} "
        f"updated_concepts={updated_mds} latest_date={stats['max_date_iso']} "
        f"series={stats['total_series']} periods={stats['total_periods']}"
    )
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
