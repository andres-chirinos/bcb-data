---
type: BCB Statistical Sector
title: Tipo de Cambio Oficial
description: Sector 'Tipo de Cambio Oficial' del panel de Estadísticas Semanales del BCB con 1 variable y 1 serie.
resource: /data/sectores/tipo_de_cambio_oficial.csv
tags:
- bcb
- sector
- tipo_de_cambio_oficial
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
  - path: /data/sectores/tipo_de_cambio_oficial.csv
    sha256: cc2daabf673722d135d8b02fdfca2327c44ebbfd88481c32d79a6264b38f4323
    format: csv
    media_type: text/csv
    byte_size: 237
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
      start: '2026-06-30'
      end: '2026-12-18'
---

# Tipo de Cambio Oficial

## Description & Domain Context

Sector **Tipo de Cambio Oficial** del panel del BCB. Agrupa **1 variable** y
**1 serie** (combinaciones variable × denominación). El CSV ancho del
sector contiene **7 filas** de fechas.

> **Transición cambiaria (junio 2026):** Esta serie comienza el `2026-06-30` tras
> la discontinuación del sector histórico
> [Tipos de cambio y valor referencial del dólar estadounidense](tipos_de_cambio_y_valor_referencial_del_dolar_estadounidense.md)
> (`2026-05-31`). Debido a que cuenta con menos de 12 meses de historia, sus
> variaciones `interanual` en `kpis_long.csv` presentan `anterior` y `delta`
> vacíos de forma esperada.

## Variables y denominaciones

| Variable | Denominaciones | Series |
| :--- | :--- | ---: |
| Tipo de Cambio Oficial | `Total` | 1 |

## Operational Interaction & Example Queries

```sql
-- Serie más reciente de Tipo de Cambio Oficial
SELECT variable, moneda, fecha, valor
FROM read_csv_auto('data/series_long.csv')
WHERE sector = 'Tipo de Cambio Oficial'
ORDER BY fecha_iso DESC
LIMIT 20;
```

```python
import pandas as pd

df = pd.read_csv("data/sectores/tipo_de_cambio_oficial.csv", parse_dates=["fecha_iso"])
print(df.tail())
```

## Archivos

* [CSV ancho del sector](../data/sectores/tipo_de_cambio_oficial.csv)
* [Serie larga completa](../data/series_long.csv)
