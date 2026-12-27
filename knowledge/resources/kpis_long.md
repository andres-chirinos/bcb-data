---
type: Tabular Resource
title: kpis_long.csv — indicadores de coyuntura
description: KPI por sector, corte, variación, variable y fecha.
resource: /data/kpis_long.csv
tags:
- csv
- kpi
- coyuntura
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
  labels:
    pref_label:
      es: Indicadores KPI de coyuntura BCB
      en: BCB short-term KPI indicators
  metadata:
  - standard: datapackage/2.0
    path: /datapackage.json
    sha256: fd4abf69e09d29f5653b619229339bf7b6f63bf5c1a14bc27f14500ce7059706
    format: json
    publisher:
      name: Banco Central de Bolivia (BCB)
      ref: https://www.bcb.gob.bo/
    license: NOASSERTION
  contracts:
  - standard: tableschema/2.0
    path: /resources/kpis_long.schema.json
    sha256: 80f976166fa517dce7083f8920797ef96c192340232ff22cf3b56d97968c6036
    format: json
  distributions:
  - path: /data/kpis_long.csv
    sha256: 435491044be8407fcc6ce991dd1ea6ab8378c6ffdfe9f9ad1ee75b8470af3a18
    format: csv
    media_type: text/csv
    byte_size: 64955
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

# kpis_long.csv

## Description & Domain Context

Indicadores de coyuntura calculados por el BCB para cada sector. Una fila por
combinación de sector, corte, variación, variable y fecha.

* Filas: **460**
* Columnas: **9**
* Tamaño: **64.955 bytes**
* SHA-256: `sha256:435491044be8407fcc6ce991dd1ea6ab8378c6ffdfe9f9ad1ee75b8470af3a18`

## Data Dictionary & Semantic Anchors

| Columna | Tipo | Descripción |
| :--- | :--- | :--- |
| `sector` | string | Sector del KPI. |
| `corte` | string | `mensual`, `semanal` o `diario`. |
| `variacion` | string | `mensual`, `interanual` o `acumulada`. |
| `fecha` | string | Fecha del indicador en formato `d/m/aaaa` (sin ceros a la izquierda). |
| `fecha_iso` | date | Fecha normalizada ISO 8601 (`aaaa-mm-dd`). |
| `variable` | string | Variable del indicador. |
| `valor` | number | Valor actual. |
| `anterior` | number | Valor de referencia informado por el API (puede quedar vacío si no existe base comparable). |
| `delta` | number | `valor - anterior` calculado por el scraper (vacío si falta `anterior`). |

> `anterior` depende del corte y de la variación; no lo interprete como una
> fecha fija. Además, la columna `fecha` varía entre sectores (por ejemplo, el
> sector histórico discontinuado *Tipos de cambio y valor referencial del dólar
> estadounidense* permanece congelado en mayo de 2026) y las variaciones
> `interanual` presentan `anterior` y `delta` vacíos para series con menos de
> 12 meses de historia (como *Tipo de Cambio Oficial*, iniciada el `2026-06-30`).
> Para series históricas use `series_long.csv`.

## Operational Interaction & Example Queries

```sql
-- Últimos KPI diarios de Banca Central
SELECT variable, valor, anterior, delta, fecha
FROM read_csv_auto('data/kpis_long.csv')
WHERE sector = 'Banca Central' AND corte = 'diario'
ORDER BY variable;
```

## Archivo

* [kpis_long.csv](../data/kpis_long.csv)
