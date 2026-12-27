---
type: BCB Statistical Sector
title: Operaciones con Títulos Públicos y financiamiento del BCB
description: Sector 'Operaciones con Títulos Públicos y financiamiento del BCB' del panel de Estadísticas Semanales del BCB
  con 7 variables y 23 series.
resource: /data/sectores/operaciones_con_titulos_publicos_y_financiamiento_del_bcb.csv
tags:
- bcb
- sector
- operaciones_con_titulos_publicos_y_financiamiento_del_bcb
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
  - path: /data/sectores/operaciones_con_titulos_publicos_y_financiamiento_del_bcb.csv
    sha256: 4c487a32ef281ec88bdb736994e082eb2098b11806e0e97642dbfc654eb9a092
    format: csv
    media_type: text/csv
    byte_size: 57935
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
      start: '1998-09-30'
      end: '2026-12-18'
---

# Operaciones con Títulos Públicos y financiamiento del BCB

## Description & Domain Context

Sector **Operaciones con Títulos Públicos y financiamiento del BCB** del panel del BCB. Agrupa **7 variables** y
**23 series** (combinaciones variable × denominación). El CSV ancho del
sector contiene **340 filas** de fechas.

## Variables y denominaciones

| Variable | Denominaciones | Series |
| :--- | :--- | ---: |
| Banco Central de Bolivia | `ME`, `MN`, `MVDOL`, `Total`, `UFV` | 5 |
| Créditos de Liquidez c/garantía del encaje legal en títulos | `ME, MVDOL`, `MN, UFV`, `Total` | 3 |
| Financiamiento de corto plazo al sistema financiero | `Total` | 1 |
| Reportos | `ME, MVDOL`, `MN, UFV`, `Total` | 3 |
| Saldos netos de títulos | `Total` | 1 |
| Tesoro General de la Nación | `ME`, `MN`, `MVDOL`, `Total`, `UFV` | 5 |
| Venta directa de títulos del BCB | `ME`, `MN`, `MVDOL`, `Total`, `UFV` | 5 |

## Operational Interaction & Example Queries

```sql
-- Serie más reciente de Operaciones con Títulos Públicos y financiamiento del BCB
SELECT variable, moneda, fecha, valor
FROM read_csv_auto('data/series_long.csv')
WHERE sector = 'Operaciones con Títulos Públicos y financiamiento del BCB'
ORDER BY fecha_iso DESC
LIMIT 20;
```

```python
import pandas as pd

df = pd.read_csv("data/sectores/operaciones_con_titulos_publicos_y_financiamiento_del_bcb.csv", parse_dates=["fecha_iso"])
print(df.tail())
```

## Archivos

* [CSV ancho del sector](../data/sectores/operaciones_con_titulos_publicos_y_financiamiento_del_bcb.csv)
* [Serie larga completa](../data/series_long.csv)
