---
type: BCB Statistical Sector
title: Agregados Monetarios
description: Sector 'Agregados Monetarios' del panel de Estadísticas Semanales del BCB con 6 variables y 15 series.
resource: /data/sectores/agregados_monetarios.csv
tags:
- bcb
- sector
- agregados_monetarios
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
  last_modified: '2026-12-24T00:00:00Z'
- id: api-bcb
  resource: https://www.bcb.gob.bo/bcb_estadisticas/api.php?v=4.0.5
  title: API JSON de Estadísticas Semanales (v=4.0.5)
  author: org:bcb-bolivia
  last_modified: '2026-12-24T00:00:00Z'
x-odkn:
  metadata:
  - standard: datapackage/2.0
    path: /datapackage.json
    sha256: 09a0ad9d71ff7cde34899f19d1de8793638bc4366a357fcf4d8a3fb8ec5d4833
    format: json
    publisher:
      name: Banco Central de Bolivia (BCB)
      ref: https://www.bcb.gob.bo/
    license: NOASSERTION
  distributions:
  - path: /data/sectores/agregados_monetarios.csv
    sha256: e2679c5688628f4103fd207a866be733b601bda620dd9e9bcd95b6b7a61890c7
    format: csv
    media_type: text/csv
    byte_size: 124148
  lineage:
  - relation: prov:wasDerivedFrom
    path: /resources/series_long.md
  relations:
  - predicate: skos:broader
    path: /datasets/estadisticas_semanales_bcb.md
  - predicate: dct:spatial
    ref: wd:Q750
  coverage:
    temporal:
      start: '1987-12-31'
      end: '2026-12-24'
---

# Agregados Monetarios

## Description & Domain Context

Sector **Agregados Monetarios** del panel del BCB. Agrupa **6 variables** y
**15 series** (combinaciones variable × denominación). El CSV ancho del
sector contiene **458 filas** de fechas.

## Variables y denominaciones

| Variable | Denominaciones | Series |
| :--- | :--- | ---: |
| M1' | `ME`, `MN`, `PRO MEMORIA ME`, `Total` | 4 |
| M1/M1' | `Total` | 1 |
| M2' | `ME`, `MN`, `PRO MEMORIA ME`, `Total` | 4 |
| M2/M2' | `Total` | 1 |
| M3' | `ME`, `MN`, `PRO MEMORIA ME`, `Total` | 4 |
| M3/M3' | `Total` | 1 |

## Operational Interaction & Example Queries

```sql
-- Serie más reciente de Agregados Monetarios
SELECT variable, moneda, fecha, valor
FROM read_csv_auto('data/series_long.csv')
WHERE sector = 'Agregados Monetarios'
ORDER BY fecha_iso DESC
LIMIT 20;
```

```python
import pandas as pd

df = pd.read_csv("data/sectores/agregados_monetarios.csv", parse_dates=["fecha_iso"])
print(df.tail())
```

## Archivos

* [CSV ancho del sector](../data/sectores/agregados_monetarios.csv)
* [Serie larga completa](../data/series_long.csv)
