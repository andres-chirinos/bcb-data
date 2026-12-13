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
    sha256: fc919550c3a6be1f5c53437e6509a6531dc8176258eea89d0c2a02e4e6f8b6a1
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
    sha256: 82d3dcedc1ece1930a88a025fd5e7184326f85e824f57abba9a9d36595ff45ad
    format: csv
    media_type: text/csv
    byte_size: 4866684
  - path: /data/series_wide.csv
    sha256: f4a2e29520afee5fff375033f9380b9dd25b0a08fa79dc6d9a72dc4bcb27fa08
    format: csv
    media_type: text/csv
    byte_size: 882194
  - path: /data/kpis_long.csv
    sha256: b305802290664d63a4e7c0f4b7e9b1f829536ff21495bc23fcfffb88514d13ce
    format: csv
    media_type: text/csv
    byte_size: 60414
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
