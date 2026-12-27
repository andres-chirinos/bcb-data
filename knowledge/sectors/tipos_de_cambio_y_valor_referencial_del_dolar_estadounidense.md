---
type: BCB Statistical Sector
title: Tipos de cambio y valor referencial del dólar estadounidense
description: Sector 'Tipos de cambio y valor referencial del dólar estadounidense' del panel de Estadísticas Semanales del
  BCB con 4 variables y 4 series.
resource: /data/sectores/tipos_de_cambio_y_valor_referencial_del_dolar_estadounidense.csv
tags:
- bcb
- sector
- tipos_de_cambio_y_valor_referencial_del_dolar_estadounidense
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
  - path: /data/sectores/tipos_de_cambio_y_valor_referencial_del_dolar_estadounidense.csv
    sha256: 55521ba983408671204c1a55924e04a517902c72da7f770c01d1bd44e8c327ac
    format: csv
    media_type: text/csv
    byte_size: 16242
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
      end: '2026-05-31'
---

# Tipos de cambio y valor referencial del dólar estadounidense

## Description & Domain Context

Sector **Tipos de cambio y valor referencial del dólar estadounidense** del panel del BCB. Agrupa **4 variables** y
**4 series** (combinaciones variable × denominación). El CSV ancho del
sector contiene **451 filas** de fechas.

> **Serie histórica discontinuada (mayo 2026):** Este sector concluye el
> `2026-05-31` (las dos series de *Valor referencial* cubren únicamente
> `2025-12-31` a `2026-05-31`). A partir del `2026-06-30` el BCB publica el
> nuevo sector [Tipo de Cambio Oficial](tipo_de_cambio_oficial.md). En
> `kpis_long.csv`, las filas de este sector permanecen congeladas en mayo de
> 2026 y sus variaciones `interanual` carecen de base para las series de valor
> referencial.

## Variables y denominaciones

| Variable | Denominaciones | Series |
| :--- | :--- | ---: |
| Tipo de Cambio Oficial compra BCB | `Total` | 1 |
| Tipo de cambio de venta en el Bolsín | `Total` | 1 |
| Valor referencial de compra del dólar estadounidense | `Total` | 1 |
| Valor referencial de venta del dólar estadounidense | `Total` | 1 |

## Operational Interaction & Example Queries

```sql
-- Serie más reciente de Tipos de cambio y valor referencial del dólar estadounidense
SELECT variable, moneda, fecha, valor
FROM read_csv_auto('data/series_long.csv')
WHERE sector = 'Tipos de cambio y valor referencial del dólar estadounidense'
ORDER BY fecha_iso DESC
LIMIT 20;
```

```python
import pandas as pd

df = pd.read_csv("data/sectores/tipos_de_cambio_y_valor_referencial_del_dolar_estadounidense.csv", parse_dates=["fecha_iso"])
print(df.tail())
```

## Archivos

* [CSV ancho del sector](../data/sectores/tipos_de_cambio_y_valor_referencial_del_dolar_estadounidense.csv)
* [Serie larga completa](../data/series_long.csv)
