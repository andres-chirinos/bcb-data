---
type: BCB Statistical Sector
title: Encaje Legal
description: Sector 'Encaje Legal' del panel de Estadísticas Semanales del BCB con 8 variables y 11 series.
resource: /data/sectores/encaje_legal.csv
tags:
- bcb
- sector
- encaje_legal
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
  metadata:
  - standard: datapackage/2.0
    path: /datapackage.json
    sha256: 0c418d4bd6b083a9c2d14f8592c159c0c4e5d69bb65093768ab1c9905d004338
    format: json
    publisher:
      name: Banco Central de Bolivia (BCB)
      ref: https://www.bcb.gob.bo/
    license: NOASSERTION
  distributions:
  - path: /data/sectores/encaje_legal.csv
    sha256: aac876b5669555956232b06587a60a44b4c666c2b563916a4b0f71cf83ad49f0
    format: csv
    media_type: text/csv
    byte_size: 70821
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
      start: '1999-07-31'
      end: '2026-12-18'
---

# Encaje Legal

## Description & Domain Context

Sector **Encaje Legal** del panel del BCB. Agrupa **8 variables** y
**11 series** (combinaciones variable × denominación). El CSV ancho del
sector contiene **330 filas** de fechas.

## Variables y denominaciones

| Variable | Denominaciones | Series |
| :--- | :--- | ---: |
| Efectivo ME, MVDOL | `Total` | 1 |
| Efectivo MN, UFV | `PRO MEMORIA MN`, `Total` | 2 |
| Encaje Constituido | `Total` | 1 |
| Excedente ME, MVDOL | `Total` | 1 |
| Excedente MN, UFV | `PRO MEMORIA MN`, `Total` | 2 |
| Excedente de Encaje | `Total` | 1 |
| Títulos ME, MVDOL | `Total` | 1 |
| Títulos MN, UFV | `PRO MEMORIA MN`, `Total` | 2 |

## Operational Interaction & Example Queries

```sql
-- Serie más reciente de Encaje Legal
SELECT variable, moneda, fecha, valor
FROM read_csv_auto('data/series_long.csv')
WHERE sector = 'Encaje Legal'
ORDER BY fecha_iso DESC
LIMIT 20;
```

```python
import pandas as pd

df = pd.read_csv("data/sectores/encaje_legal.csv", parse_dates=["fecha_iso"])
print(df.tail())
```

## Archivos

* [CSV ancho del sector](../data/sectores/encaje_legal.csv)
* [Serie larga completa](../data/series_long.csv)
