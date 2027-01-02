---
type: BCB Statistical Sector
title: Banca Central
description: Sector 'Banca Central' del panel de Estadísticas Semanales del BCB con 10 variables y 27 series.
resource: /data/sectores/banca_central.csv
tags:
- bcb
- sector
- banca_central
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
  - path: /data/sectores/banca_central.csv
    sha256: dfa2692c06ab3a43e5362dd19f9ce4b08a2f24776e0fd002def18cf3311710c6
    format: csv
    media_type: text/csv
    byte_size: 172598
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

# Banca Central

## Description & Domain Context

Sector **Banca Central** del panel del BCB. Agrupa **10 variables** y
**27 series** (combinaciones variable × denominación). El CSV ancho del
sector contiene **458 filas** de fechas.

## Variables y denominaciones

| Variable | Denominaciones | Series |
| :--- | :--- | ---: |
| Base Monetaria | `Total` | 1 |
| Base monetaria en moneda nacional (MN + UFV) | `Total` | 1 |
| Billetes y Monedas | `Total` | 1 |
| Crédito Interno Neto | `ME`, `MN`, `PRO MEMORIA ME`, `Total` | 4 |
| Crédito Neto al SPNF | `Total` | 1 |
| Crédito a otros sectores (financiero y privado) | `ME`, `MN`, `PRO MEMORIA ME`, `Total` | 4 |
| Crédito del BCB al SPNF | `ME`, `MN`, `PRO MEMORIA ME`, `Total` | 4 |
| Depósitos del SPNF en el BCB | `ME`, `MN`, `PRO MEMORIA ME`, `Total` | 4 |
| Emisión Monetaria | `Total` | 1 |
| Reservas bancarias | `ME`, `MN`, `MVDOL`, `PRO MEMORIA ME + MVDOL`, `Total`, `UFV` | 6 |

## Operational Interaction & Example Queries

```sql
-- Serie más reciente de Banca Central
SELECT variable, moneda, fecha, valor
FROM read_csv_auto('data/series_long.csv')
WHERE sector = 'Banca Central'
ORDER BY fecha_iso DESC
LIMIT 20;
```

```python
import pandas as pd

df = pd.read_csv("data/sectores/banca_central.csv", parse_dates=["fecha_iso"])
print(df.tail())
```

## Archivos

* [CSV ancho del sector](../data/sectores/banca_central.csv)
* [Serie larga completa](../data/series_long.csv)
