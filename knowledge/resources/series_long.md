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
  last_modified: '2026-11-06T00:00:00Z'
- id: api-bcb
  resource: https://www.bcb.gob.bo/bcb_estadisticas/api.php?v=4.0.5
  title: API JSON de Estadísticas Semanales (v=4.0.5)
  author: org:bcb-bolivia
  last_modified: '2026-11-06T00:00:00Z'
x-odkn:
  labels:
    pref_label:
      es: Series históricas BCB (formato largo)
      en: BCB historical series (long format)
  metadata:
  - standard: datapackage/2.0
    path: /datapackage.json
    sha256: f53f5389eb60d644e7b2f25f358542703cfa500cd7830ff14d053ed7388295b3
    format: json
    publisher:
      name: Banco Central de Bolivia (BCB)
      ref: https://www.bcb.gob.bo/
    license: NOASSERTION
  contracts:
  - standard: tableschema/2.0
    path: /resources/series_long.schema.json
    sha256: f4451e735ccf6d033f9625dd289dd0d5e037b59d9840195da1ae6c9ada9c4202
    format: json
  distributions:
  - path: /data/series_long.csv
    sha256: 7c2118a222cc8979ace9c566608303c84ea80593d739f2779c1213bba630c39d
    format: csv
    media_type: text/csv
    byte_size: 4812742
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

* Filas: **53.938**
* Columnas: **6**
* Tamaño: **4.812.742 bytes**
* SHA-256: `sha256:7c2118a222cc8979ace9c566608303c84ea80593d739f2779c1213bba630c39d`

## Data Dictionary & Semantic Anchors

| Columna | Tipo | Descripción |
| :--- | :--- | :--- |
| `sector` | string | Sector temático del BCB (p. ej. `Banca Central`). |
| `variable` | string | Nombre de la variable tal como la publica el BCB. |
| `moneda` | string | Denominación: `MN`, `ME`, `MVDOL`, `UFV`, `Total` o `PRO MEMORIA …`. |
| `fecha` | string | Fecha original del API en formato `dd/mm/aaaa`. |
| `fecha_iso` | string | Fecha normalizada ISO 8601 (`aaaa-mm-dd`) para ordenar y unir. |
| `valor` | number | Valor de la serie; puede ser negativo (p. ej. depósitos). |

Los valores nulos se omiten (no hay filas con `valor` vacío). Cada serie puede
tener una longitud distinta; no todas cubren los 469 períodos.

## Operational Interaction & Example Queries

```sql
-- Promedio anual de la Base Monetaria (Total)
SELECT date_trunc('year', fecha_iso) AS anio, avg(valor) AS promedio
FROM read_csv_auto('data/series_long.csv')
WHERE variable = 'Base Monetaria' AND moneda = 'Total'
GROUP BY 1 ORDER BY 1;
```

## Archivo

* [series_long.csv](../data/series_long.csv)
