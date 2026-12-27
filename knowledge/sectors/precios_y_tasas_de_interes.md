---
type: BCB Statistical Sector
title: Precios y tasas de interés
description: Sector 'Precios y tasas de interés' del panel de Estadísticas Semanales del BCB con 14 variables y 14 series.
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
    sha256: af201f563e2cf1381b117a96d63952a936d501fd6be80ae98d72e28e92bedb20
    format: json
    publisher:
      name: Banco Central de Bolivia (BCB)
      ref: https://www.bcb.gob.bo/
    license: NOASSERTION
  distributions:
  - path: /data/sectores/precios_y_tasas_de_interes.csv
    sha256: f4145ff03075f2c69fa2f93a1fda94429f730a4f85765eaa6bfaee316efcabd8
    format: csv
    media_type: text/csv
    byte_size: 88689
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

# Precios y tasas de interés

## Description & Domain Context

Sector **Precios y tasas de interés** del panel del BCB. Agrupa **14 variables** y
**14 series** (combinaciones variable × denominación). El CSV ancho del
sector contiene **458 filas** de fechas.

> **Nota de extracción (`2016=100`):** El WAF del BCB bloquea con HTTP 403 las
> peticiones `action=series` que contienen `(2016=100)` en el nombre de variable
> (*Índice de Precios al Consumidor*, *Índice Núcleo* e *Índice Subyacente*).
> `bcb_scraper.py` recupera sus puntos oficiales combinando el respaldo anual
> `datos-banco-central-anual.js` (1987/1992–2025) y la ventana mensual reciente
> de `action=resumen` (octubre 2025–noviembre 2026).

## Variables y denominaciones

| Variable | Denominaciones | Series |
| :--- | :--- | ---: |
| Tasa premio de reporto del BCB en ME | `Total` | 1 |
| Tasa premio de reporto del BCB en MN | `Total` | 1 |
| Variación a doce meses inflación núcleo | `Total` | 1 |
| Variación a doce meses inflación subyacente | `Total` | 1 |
| Variación a doce meses inflación total | `Total` | 1 |
| Variación acumulada en el año inflación núcleo | `Total` | 1 |
| Variación acumulada en el año inflación subyacente | `Total` | 1 |
| Variación acumulada en el año inflación total | `Total` | 1 |
| Variación mensual inflación núcleo | `Total` | 1 |
| Variación mensual inflación subyacente | `Total` | 1 |
| Variación mensual inflación total | `Total` | 1 |
| Índice Núcleo (2016=100) | `Total` | 1 |
| Índice Subyacente (2016=100) | `Total` | 1 |
| Índice de Precios al Consumidor (2016=100) | `Total` | 1 |

## Operational Interaction & Example Queries

```sql
-- Serie más reciente de Precios y tasas de interés
SELECT variable, moneda, fecha, valor
FROM read_csv_auto('data/series_long.csv')
WHERE sector = 'Precios y tasas de interés'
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
