---
type: Dataset
title: Estadísticas Semanales del Banco Central de Bolivia
description: Serie histórica de estadísticas semanales del BCB normalizada a formato tabular.
resource: https://www.bcb.gob.bo/bcb_estadisticas/index.php
tags:
- bcb
- series-temporales
- bolivia
- macroeconomia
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
      es: Estadísticas Semanales del Banco Central de Bolivia
      en: Central Bank of Bolivia Weekly Statistics
    alt_label:
      es:
      - Estadísticas BCB
      - Panel bcb_estadisticas
  coverage:
    temporal:
      start: '1987-12-31'
      end: '2026-11-06'
      accrual_periodicity: P1M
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
  - standard: tableschema/2.0
    path: /resources/kpis_long.schema.json
    sha256: b9ccdc44de16ebd1cfc4f8739fc14eb5e774990bb8251c63c18ed74bdda47647
    format: json
  distributions:
  - path: /data/series_long.csv
    sha256: 7c2118a222cc8979ace9c566608303c84ea80593d739f2779c1213bba630c39d
    format: csv
    media_type: text/csv
    byte_size: 4812742
  - path: /data/series_wide.csv
    sha256: e5a81a234436784f432c6a0c58ec15d3b0bf6f7e7310620e7120b7b770988888
    format: csv
    media_type: text/csv
    byte_size: 881721
  - path: /data/kpis_long.csv
    sha256: 651dd2ab6d20aab5699b77091fb39bfa06c58730943f2db4a6d4210cb2ea1224
    format: csv
    media_type: text/csv
    byte_size: 59980
  lineage:
  - relation: prov:wasGeneratedBy
    path: /pipeline/bcb_scraper.md
    engine: python
    job: bcb_scraper.py
    repository: https://github.com/andres-chirinos/bcb-data
  relations:
  - predicate: dct:spatial
    ref: wd:Q750
  - predicate: skos:related
    path: /datasets/familias_documentos_bcb.md
  - predicate: skos:related
    path: /api/bcb_estadisticas_api.md
  - predicate: skos:related
    path: /references/glosario.md
  - predicate: skos:related
    path: /rules/no_sumar_denominaciones.md
  - predicate: skos:related
    path: /rules/cobertura_y_unidades_bcb.md
  - predicate: skos:relatedMatch
    ref: ine:datasets/familias_documentos_ine
  - predicate: skos:relatedMatch
    ref: comex:datasets/comercio_exterior_bolivia
---

# Estadísticas Semanales del Banco Central de Bolivia

## Description & Domain Context

El Banco Central de Bolivia publica en su panel `bcb_estadisticas` un conjunto
de series monetarias, financieras, cambiarias y de precios. Este bundle las
descarga mediante el API JSON del propio panel y las reorganiza en tres
artefactos tabulares:

* **`series_long.csv`** — formato largo, una fila por
  `(sector, variable, moneda, fecha)`. Es la fuente canónica.
* **`series_wide.csv`** — matriz de 469 filas por
  144 columnas de series, útil para gráficos y modelos.
* **`kpis_long.csv`** — indicadores de coyuntura por sector, corte
  (`mensual`, `semanal`, `diario`) y tipo de variación
  (`mensual`, `interanual`, `acumulada`).

Cobertura: **10 sectores**, **86 variables**,
**144 series** y **469 períodos** entre 31/12/1987 y
6/11/2026. La fecha de actualización declarada por el BCB al momento de la
extracción fue **6/11/2026**.

## Methodology, Scope & Biases

* **Fuente primaria:** API JSON del panel de Estadísticas Semanales del BCB
  (`action: metadata | series | kpis`, versión `v=4.0.5`).
* **Grano temporal:** mensual para `series`; los KPI agregan el último dato
  disponible según el corte solicitado.
* **Denominaciones:** cada variable puede publicarse en `MN` (moneda nacional),
  `ME` (moneda extranjera), `MVDOL` (unidad indexada), `UFV` (Unidad de Fomento
  de Vivienda), `Total` y variantes `PRO MEMORIA`. No sume denominaciones
  distintas sin verificar la definición en el [glosario](../references/glosario.md).
* **Revisiones:** el BCB puede corregir cifras históricas; este bundle es una
  fotografía y no un flujo incremental. Vuelva a ejecutar el scraper para
  refrescar.
* **Unidades:** el API no entrega unidades por variable. Consulte la definición
  del sector y del indicador antes de interpretar magnitudes.
* **Cobertura histórica:** las series comienzan en 1987; los primeros años
  incluyen el período de alta inflación y cambios de régimen monetario, por lo
  que las comparaciones de largo plazo requieren cautela.
* **KPI:** son un resumen de coyuntura, no una serie histórica completa. Para
  análisis temporal use `series_long.csv`.

## Operational Interaction & Example Queries

```sql
-- Último valor disponible por serie de Sector Externo
SELECT variable, moneda, fecha, valor
FROM read_csv_auto('data/series_long.csv')
WHERE sector = 'Sector Externo'
QUALIFY row_number() OVER (
    PARTITION BY variable, moneda ORDER BY fecha_iso DESC
) = 1
ORDER BY variable, moneda;
```

```python
import pandas as pd

df = pd.read_csv("data/series_long.csv")
print(df.groupby("sector").size().sort_values(ascending=False))
```

## Data Dictionary & Semantic Anchors

Los esquemas completos están en [Recursos tabulares](../resources/index.md).
Los conceptos monetarios y macroeconómicos se anclan en el
[glosario](../references/glosario.md).

## Archivos

* [series_long.csv](../data/series_long.csv)
* [series_wide.csv](../data/series_wide.csv)
* [kpis_long.csv](../data/kpis_long.csv)
* [Ejemplo: Banca Central](../data/sectores/banca_central.csv)
