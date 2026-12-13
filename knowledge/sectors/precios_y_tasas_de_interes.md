---
type: BCB Statistical Sector
title: Precios y tasas de intéres
description: Sector 'Precios y tasas de intéres' del panel de Estadísticas Semanales del BCB con 11 variables y 11 series.
resource: /data/sectores/precios_y_tasas_de_interes.csv
tags:
- bcb
- sector
- precios_y_tasas_de_interes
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
  last_modified: '2026-11-06T00:00:00Z'
- id: api-bcb
  resource: https://www.bcb.gob.bo/bcb_estadisticas/api.php?v=4.0.5
  title: API JSON de Estadísticas Semanales (v=4.0.5)
  author: org:bcb-bolivia
  last_modified: '2026-11-06T00:00:00Z'
x-odkn:
  metadata:
  - standard: datapackage/2.0
    path: /datapackage.json
    sha256: fc919550c3a6be1f5c53437e6509a6531dc8176258eea89d0c2a02e4e6f8b6a1
    format: json
    publisher:
      name: Banco Central de Bolivia (BCB)
      ref: https://www.bcb.gob.bo/
    license: NOASSERTION
  distributions:
  - path: /data/sectores/precios_y_tasas_de_interes.csv
    sha256: 2f4c7e3047caa6fe2479ca4210ee06790e22c396c20613709fe716f0d913b4ac
    format: csv
    media_type: text/csv
    byte_size: 85800
  lineage:
  - relation: prov:wasDerivedFrom
    path: /resources/series_long.md
  relations:
  - predicate: skos:broader
    path: /datasets/estadisticas_semanales_bcb.md
  - predicate: dct:spatial
    ref: wd:Q750
---

# Precios y tasas de intéres

## Description & Domain Context

Sector **Precios y tasas de intéres** del panel del BCB. Agrupa **11 variables** y
**11 series** (combinaciones variable × denominación). El CSV ancho del
sector contiene **469 filas** de fechas.

## Variables y denominaciones

| Variable | Denominaciones | Series |
| :--- | :--- | ---: |
| Variación mensual inflación total | `Total` | 1 |
| Variación acumulada en el año inflación total | `Total` | 1 |
| Variación a doce meses inflación total | `Total` | 1 |
| Variación mensual inflación núcleo | `Total` | 1 |
| Variación acumulada en el año inflación núcleo | `Total` | 1 |
| Variación a doce meses inflación núcleo | `Total` | 1 |
| Variación mensual inflación subyacente | `Total` | 1 |
| Variación acumulada en el año inflación subyacente | `Total` | 1 |
| Variación a doce meses inflación subyacente | `Total` | 1 |
| Tasa premio de reporto del BCB en MN | `Total` | 1 |
| Tasa premio de reporto del BCB en ME | `Total` | 1 |

## Operational Interaction & Example Queries

```sql
-- Serie más reciente de Precios y tasas de intéres
SELECT variable, moneda, fecha, valor
FROM read_csv_auto('data/series_long.csv')
WHERE sector = 'Precios y tasas de intéres'
ORDER BY fecha_iso DESC
LIMIT 20;
```

```python
import pandas as pd

df = pd.read_csv("data/sectores/precios_y_tasas_de_interes.csv", parse_dates=["fecha_iso"])
print(df.tail())
```

## Archivos

* [CSV ancho del sector](../data/sectores/precios_y_tasas_de_interes.csv)
* [Serie larga completa](../data/series_long.csv)
