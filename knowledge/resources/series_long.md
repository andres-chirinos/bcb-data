---
type: Tabular Resource
title: series_long.csv — formato largo
description: Una fila por sector, variable, moneda y fecha; fuente canónica del bundle.
resource: /data/series_long.csv
tags:
- csv
- tidy-data
- series-temporales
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
  labels:
    pref_label:
      es: Series históricas BCB (formato largo)
      en: BCB historical series (long format)
  metadata:
  - standard: datapackage/2.0
    path: /datapackage.json
    sha256: 09a0ad9d71ff7cde34899f19d1de8793638bc4366a357fcf4d8a3fb8ec5d4833
    format: json
    publisher:
      name: Banco Central de Bolivia (BCB)
      ref: https://www.bcb.gob.bo/
    license: NOASSERTION
  contracts:
  - standard: tableschema/2.0
    path: /resources/series_long.schema.json
    sha256: a2440e09d6157a38bbb8fad5a50de3453dde23355932b512fa45f54e16b34add
    format: json
  distributions:
  - path: /data/series_long.csv
    sha256: 9ffe4f5dfd0ac9461da929725ff56969a15c0d84de4a16a4fbaf9d158cf13fb6
    format: csv
    media_type: text/csv
    byte_size: 4928652
  lineage:
  - relation: prov:wasDerivedFrom
    path: /datasets/estadisticas_semanales_bcb.md
  - relation: prov:wasGeneratedBy
    path: /pipeline/bcb_scraper.md
    engine: python
    job: bcb_scraper.py
    repository: https://github.com/andres-chirinos/bcb-data
  relations:
  - predicate: skos:broader
    path: /datasets/estadisticas_semanales_bcb.md
  - predicate: dct:spatial
    ref: wd:Q750
---

# series_long.csv

## Description & Domain Context

Formato largo canónico: una fila por combinación de sector, variable,
denominación monetaria y fecha. Es el artefacto recomendado para filtros,
agregaciones y series temporales.

* Filas: **54.660**
* Columnas: **6**
* Tamaño: **4.928.652 bytes**
* SHA-256: `sha256:9ffe4f5dfd0ac9461da929725ff56969a15c0d84de4a16a4fbaf9d158cf13fb6`

## Data Dictionary & Semantic Anchors

| Columna | Tipo | Descripción |
| :--- | :--- | :--- |
| `sector` | string | Sector temático del BCB (p. ej. `Banca Central`). |
| `variable` | string | Nombre de la variable tal como la publica el BCB. |
| `moneda` | string | Denominación: `MN`, `ME`, `MVDOL`, `UFV`, `Total` o `PRO MEMORIA …`. |
| `fecha` | string | Fecha original del API en formato `d/m/aaaa` (sin ceros a la izquierda). |
| `fecha_iso` | date | Fecha normalizada ISO 8601 (`aaaa-mm-dd`) para ordenar y unir. |
| `valor` | number | Valor de la serie; puede ser negativo (p. ej. depósitos). |

Los valores nulos se omiten (no hay filas con `valor` vacío). Cada serie puede
tener una longitud distinta; no todas cubren los 458 cortes temporales. El grano
combina observaciones anuales (`1987–1988`), cierres mensuales (`1989+`) y una
ventana móvil semanal/diaria en el mes más reciente; deduplique a cierre de mes
antes de calcular promedios anuales.

## Operational Interaction & Example Queries

```sql
-- Promedio anual de la Base Monetaria (Total), deduplicando a cierre de mes
-- para evitar sobreponderar cortes semanales o diarios del tramo más reciente
WITH cierres_mensuales AS (
  SELECT fecha_iso, valor
  FROM read_csv_auto('data/series_long.csv')
  WHERE variable = 'Base Monetaria' AND moneda = 'Total'
  QUALIFY row_number() OVER (
    PARTITION BY date_trunc('month', fecha_iso) ORDER BY fecha_iso DESC
  ) = 1
)
SELECT date_trunc('year', fecha_iso) AS anio, avg(valor) AS promedio
FROM cierres_mensuales
GROUP BY 1 ORDER BY 1;
```

## Archivo

* [series_long.csv](../data/series_long.csv)
