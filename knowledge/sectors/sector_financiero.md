---
type: BCB Statistical Sector
title: Sector Financiero
description: Sector 'Sector Financiero' del panel de Estadísticas Semanales del BCB con 16 variables y 43 series.
resource: /data/sectores/sector_financiero.csv
tags:
- bcb
- sector
- sector_financiero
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
  - path: /data/sectores/sector_financiero.csv
    sha256: b213b8410defae19573bcb3377da1c4a206807663ef7788feb5345d72b963a5e
    format: csv
    media_type: text/csv
    byte_size: 295578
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
      end: '2026-12-18'
---

# Sector Financiero

## Description & Domain Context

Sector **Sector Financiero** del panel del BCB. Agrupa **16 variables** y
**43 series** (combinaciones variable × denominación). El CSV ancho del
sector contiene **458 filas** de fechas.

## Variables y denominaciones

| Variable | Denominaciones | Series |
| :--- | :--- | ---: |
| A la vista | `ME`, `MN`, `PRO MEMORIA MN`, `Total` | 4 |
| Ahorro en el Sistema Financiero | `ME`, `MN`, `PRO MEMORIA MN`, `Total` | 4 |
| Bolivianización Caja de Ahorro | `Total` | 1 |
| Bolivianización Créditos | `Total` | 1 |
| Bolivianización Otros | `Total` | 1 |
| Bolivianización Plazo | `Total` | 1 |
| Bolivianización Vista | `Total` | 1 |
| Bolivianización de Depósitos | `Total` | 1 |
| Bolivianización del Ahorro | `Total` | 1 |
| Caja de ahorro | `ME`, `MN`, `PRO MEMORIA MN`, `Total` | 4 |
| Cartera | `ME`, `MN`, `PRO MEMORIA MN`, `Total` | 4 |
| Crédito del sistema financiero a Empresas públicas | `ME`, `MN`, `PRO MEMORIA MN`, `Total` | 4 |
| Crédito del sistema financiero a Gobernaciones y Municipios | `ME`, `MN`, `PRO MEMORIA MN`, `Total` | 4 |
| Depósitos | `ME`, `MN`, `PRO MEMORIA MN`, `Total` | 4 |
| Otros | `ME`, `MN`, `PRO MEMORIA MN`, `Total` | 4 |
| Plazo | `ME`, `MN`, `PRO MEMORIA MN`, `Total` | 4 |

## Operational Interaction & Example Queries

```sql
-- Serie más reciente de Sector Financiero
SELECT variable, moneda, fecha, valor
FROM read_csv_auto('data/series_long.csv')
WHERE sector = 'Sector Financiero'
ORDER BY fecha_iso DESC
LIMIT 20;
```

```python
import pandas as pd

df = pd.read_csv("data/sectores/sector_financiero.csv", parse_dates=["fecha_iso"])
print(df.tail())
```

## Archivos

* [CSV ancho del sector](../data/sectores/sector_financiero.csv)
* [Serie larga completa](../data/series_long.csv)
