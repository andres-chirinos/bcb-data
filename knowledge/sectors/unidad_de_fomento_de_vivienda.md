---
type: BCB Statistical Sector
title: Unidad de Fomento de Vivienda
description: Sector 'Unidad de Fomento de Vivienda' del panel de Estadísticas Semanales del BCB con 2 variables y 2 series.
resource: /data/sectores/unidad_de_fomento_de_vivienda.csv
tags:
- bcb
- sector
- unidad_de_fomento_de_vivienda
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
    sha256: fd4abf69e09d29f5653b619229339bf7b6f63bf5c1a14bc27f14500ce7059706
    format: json
    publisher:
      name: Banco Central de Bolivia (BCB)
      ref: https://www.bcb.gob.bo/
    license: NOASSERTION
  distributions:
  - path: /data/sectores/unidad_de_fomento_de_vivienda.csv
    sha256: 1f65442129c6af9079cdfd22b292b867285fbf514e436795f781d376e40563f6
    format: csv
    media_type: text/csv
    byte_size: 11266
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
      start: '2001-12-31'
      end: '2026-12-18'
---

# Unidad de Fomento de Vivienda

## Description & Domain Context

Sector **Unidad de Fomento de Vivienda** del panel del BCB. Agrupa **2 variables** y
**2 series** (combinaciones variable × denominación). El CSV ancho del
sector contiene **301 filas** de fechas.

## Variables y denominaciones

| Variable | Denominaciones | Series |
| :--- | :--- | ---: |
| UFV (día hábil) | `Total` | 1 |
| UFV (último día del mes) | `Total` | 1 |

## Operational Interaction & Example Queries

```sql
-- Serie más reciente de Unidad de Fomento de Vivienda
SELECT variable, moneda, fecha, valor
FROM read_csv_auto('data/series_long.csv')
WHERE sector = 'Unidad de Fomento de Vivienda'
ORDER BY fecha_iso DESC
LIMIT 20;
```

```python
import pandas as pd

df = pd.read_csv("data/sectores/unidad_de_fomento_de_vivienda.csv", parse_dates=["fecha_iso"])
print(df.tail())
```

## Archivos

* [CSV ancho del sector](../data/sectores/unidad_de_fomento_de_vivienda.csv)
* [Serie larga completa](../data/series_long.csv)
