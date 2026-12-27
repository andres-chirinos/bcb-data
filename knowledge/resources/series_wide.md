---
type: Tabular Resource
title: series_wide.csv — formato ancho
description: Matriz de fechas por series con columnas 'Sector | Variable [Moneda]'.
resource: /data/series_wide.csv
tags:
- csv
- wide-data
- series-temporales
- TLP:CLEAR
generated:
  by: process:okf_build.py/1.0
  at: '2026-11-16T20:42:27-04:00'
verified:
- by: process:bcb_scraper.py/1.0
  at: '2026-11-16T20:42:27-04:00'
status: stable
stale_after: '2027-06-30T00:00:00Z'
sources:
- id: panel-bcb
  resource: https://www.bcb.gob.bo/bcb_estadisticas/index.php
  title: Panel de Estadísticas Semanales del BCB
  author: org:bcb-bolivia
  last_modified: '2026-12-18T00:00:00Z'
- id: api-bcb
  resource: https://www.bcb.gob.bo/bcb_estadisticas/api.php?v=4.0.5
  title: API JSON de Estadísticas Semanales (v=4.0.5)
  author: org:bcb-bolivia
  last_modified: '2026-12-18T00:00:00Z'
x-odkn:
  labels:
    pref_label:
      es: Series históricas BCB (formato ancho)
      en: BCB historical series (wide format)
  metadata:
  - standard: datapackage/2.0
    path: /datapackage.json
    sha256: fd4abf69e09d29f5653b619229339bf7b6f63bf5c1a14bc27f14500ce7059706
    format: json
    publisher:
      name: Banco Central de Bolivia (BCB)
      ref: https://www.bcb.gob.bo/
    license: NOASSERTION
  distributions:
  - path: /data/series_wide.csv
    sha256: d33684f68966e8a30d2ae00dd887f0900b754e5c19b07af42e995ef6cd41c30f
    format: csv
    media_type: text/csv
    byte_size: 881233
  lineage:
  - relation: prov:wasDerivedFrom
    path: /resources/series_long.md
  - relation: prov:wasGeneratedBy
    path: /pipeline/bcb_scraper.md
    engine: python
    job: bcb_scraper.py
    repository: https://github.com/andres-chirinos/bcb-data
  relations:
  - predicate: skos:broader
    path: /datasets/estadisticas_semanales_bcb.md
  - predicate: dct:spatial
    ref: wd:Q750
---

# series_wide.csv

## Description & Domain Context

Matriz ancha con una fila por fecha y una columna por serie. Los nombres de
columna siguen el patrón `Sector | Variable [Moneda]`.

* Filas: **458**
* Columnas: **166** (2 de fecha + 164 series)
* Tamaño: **881.233 bytes**
* SHA-256: `sha256:d33684f68966e8a30d2ae00dd887f0900b754e5c19b07af42e995ef6cd41c30f`

## Data Dictionary & Semantic Anchors

| Columna | Tipo | Descripción |
| :--- | :--- | :--- |
| `fecha` | string | Fecha original en formato `d/m/aaaa` (sin ceros a la izquierda). |
| `fecha_iso` | date | Fecha normalizada ISO 8601 (`aaaa-mm-dd`). |
| `Sector \| Variable [Moneda]` | number | Valor de la serie; celda vacía si no hay dato. |

## Operational Interaction & Example Queries

```python
import pandas as pd

wide = pd.read_csv("data/series_wide.csv", parse_dates=["fecha_iso"])
col = "Banca Central | Base Monetaria [Total]"
print(wide[["fecha_iso", col]].dropna().tail())
```

## Archivo

* [series_wide.csv](../data/series_wide.csv)
