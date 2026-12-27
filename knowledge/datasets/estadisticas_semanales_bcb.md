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
  last_modified: '2026-12-18T00:00:00Z'
- id: api-bcb
  resource: https://www.bcb.gob.bo/bcb_estadisticas/api.php?v=4.0.5
  title: API JSON de Estadísticas Semanales (v=4.0.5)
  author: org:bcb-bolivia
  last_modified: '2026-12-18T00:00:00Z'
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
      end: '2026-12-18'
      accrual_periodicity: P1W
  metadata:
  - standard: datapackage/2.0
    path: /datapackage.json
    sha256: 0c418d4bd6b083a9c2d14f8592c159c0c4e5d69bb65093768ab1c9905d004338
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
  - standard: tableschema/2.0
    path: /resources/kpis_long.schema.json
    sha256: 80f976166fa517dce7083f8920797ef96c192340232ff22cf3b56d97968c6036
    format: json
  distributions:
  - path: /data/series_long.csv
    sha256: 19e5fb845a288f648f48c62a39f30ac1421d8bf681ed509819f7e2f75bace201
    format: csv
    media_type: text/csv
    byte_size: 4928675
  - path: /data/series_wide.csv
    sha256: d33684f68966e8a30d2ae00dd887f0900b754e5c19b07af42e995ef6cd41c30f
    format: csv
    media_type: text/csv
    byte_size: 881233
  - path: /data/kpis_long.csv
    sha256: 435491044be8407fcc6ce991dd1ea6ab8378c6ffdfe9f9ad1ee75b8470af3a18
    format: csv
    media_type: text/csv
    byte_size: 64955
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
    ref: comex:datasets/exportaciones
  - predicate: skos:relatedMatch
    ref: comex:datasets/importaciones
---

# Estadísticas Semanales del Banco Central de Bolivia

## Description & Domain Context

El Banco Central de Bolivia publica en su panel `bcb_estadisticas` un conjunto
de series monetarias, financieras, cambiarias y de precios. Este bundle las
descarga mediante el API JSON del propio panel y las reorganiza en tres
artefactos tabulares:

* **`series_long.csv`** — formato largo, una fila por
  `(sector, variable, moneda, fecha)`. Es la fuente canónica.
* **`series_wide.csv`** — matriz de 458 filas por
  164 columnas de series, útil para gráficos y modelos.
* **`kpis_long.csv`** — indicadores de coyuntura por sector, corte
  (`mensual`, `semanal`, `diario`) y tipo de variación
  (`mensual`, `interanual`, `acumulada`).

Cobertura: **10 sectores**, **92 variables**,
**164 series** y **458 cortes temporales** entre 31/12/1987 y
18/12/2026. La fecha de actualización declarada por el BCB al momento de la
extracción fue **18/12/2026**.

## Methodology, Scope & Biases

* **Fuente primaria:** API JSON del panel de Estadísticas Semanales del BCB
  (`action: metadata | series | kpis | resumen`, versión `v=4.0.5`, más respaldo
  oficial anual `datos-banco-central-anual.js` para series bloqueadas por WAF).
* **Grano temporal mixto:** las series combinan observaciones **anuales**
  (`1987–1988`), cierres **mensuales** (`1989` en adelante) y una **ventana móvil
  semanal/diaria** en el tramo más reciente que el BCB colapsa a cierre mensual
  una vez concluido cada mes. Los KPI resumen el último dato disponible según el
  corte solicitado.
* **Cadencia y revisiones:** el panel se refresca automáticamente cada semana
  mediante `.github/workflows/update-bcb-weekly.yml` (sábados `06:00 UTC` /
  `02:00 BOT`). Cada corrida sobrescribe la fotografía completa (no es un flujo
  incremental de diferencias), por lo que las revisiones históricas del BCB se
  propagan automáticamente en cada actualización semanal.
* **Denominaciones:** cada variable puede publicarse en `MN` (moneda nacional),
  `ME` (moneda extranjera), `MVDOL` (unidad indexada), `UFV` (Unidad de Fomento
  de Vivienda), `Total` y variantes `PRO MEMORIA`. No sume denominaciones
  distintas sin verificar la definición en el [glosario](../references/glosario.md).
* **Unidades:** el API no entrega unidades por variable. Consulte la definición
  del sector y del indicador antes de interpretar magnitudes.
* **Cobertura histórica y rupturas:** las series comienzan en 1987 e incluyen
  cambios de régimen monetario y cambiario (incluida la transición de mayo/junio
  de 2026 entre *Tipos de cambio y valor referencial del dólar estadounidense* y
  *Tipo de Cambio Oficial*); las comparaciones de largo plazo requieren cautela.
* **Alcance de `datapackage.json`:** el manifiesto Frictionless indexa los 47
  recursos analíticos primarios del bundle (13 CSV del API, `familias_catalogo`,
  `familias_resumen` y los 32 archivos principales de familias documentales);
  tablas auxiliares de procedencia y clasificación (`manifiesto.csv`,
  `archivo.csv`, `catalogo_series.csv`, `denominaciones_monetarias.csv`) viven en
  el bundle con sus propios contratos y conceptos ODKN.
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
