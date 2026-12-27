---
type: Dataset
title: Familias de documentos tabulares del BCB
description: Catálogo de los 1.345 documentos descargados del portal del BCB, clasificados en 32 familias tabulares y con
  reglas de exclusión de formularios y duplicados.
resource: https://www.bcb.gob.bo/
tags:
- bcb
- catalogo
- documentos
- clasificacion
- bolivia
- TLP:CLEAR
generated:
  by: process:bcb_families.py/1.0
  at: '2026-11-16T23:01:50-04:00'
verified:
- by: process:bcb_families.py/1.0
  at: '2026-11-16T23:01:50-04:00'
status: stable
stale_after: '2027-06-30T00:00:00Z'
sources:
- id: portal-bcb
  resource: https://www.bcb.gob.bo/
  title: Portal del Banco Central de Bolivia
  author: org:bcb-bolivia
  last_modified: '2026-11-17T00:00:00Z'
x-odkn:
  labels:
    pref_label:
      es: Familias de documentos tabulares del BCB
      en: Central Bank of Bolivia Tabular Document Families
    alt_label:
      es:
      - Catálogo documental BCB
      - Familias BCB
  coverage:
    temporal:
      start: '2002-01-01'
      end: '2026-11-17'
      accrual_periodicity: P1M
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
    path: /resources/familias_catalogo.schema.json
    sha256: ac83d10cf78479038ad7eda872be5f17804db4041e0567fcdffa4f0fa2cbc968
    format: json
  distributions:
  - path: /data/familias_catalogo.csv
    sha256: a21ee6922f0d8d9ddce69c96d48eb9b18a94770e9102f6a466516ec5fb0860bc
    format: csv
    media_type: text/csv
    byte_size: 289038
  - path: /data/familias_resumen.json
    sha256: 4b6c41e2f630f1be6c89a700f327e5e644ca608a463c84902b67bd3355acb0dd
    format: json
    media_type: application/json
    byte_size: 1384
  - path: /data/familias/catalogo_series.csv
    sha256: c4a42ade025a5575a3ae688b0b60994da334db13f089bb2feea0bef06eae6d8d
    format: csv
    media_type: text/csv
    byte_size: 5022642
  - path: /data/familias/resumen_familias_datos.json
    sha256: 20ea9dd3affe0f5eed3ea370a339b5907202fdfd42655bf74d290c0916c55340
    format: json
    media_type: application/json
    byte_size: 5613
  lineage:
  - relation: prov:wasGeneratedBy
    path: /pipeline/bcb_families.md
    engine: python
    job: bcb_families.py
    repository: https://github.com/andres-chirinos/bcb-data
  - relation: prov:wasGeneratedBy
    path: /pipeline/bcb_tidy_families.md
    engine: python
    job: bcb_tidy_families.py
    repository: https://github.com/andres-chirinos/bcb-data
  - relation: prov:wasGeneratedBy
    path: /pipeline/bcb_lineage.md
    engine: python
    job: bcb_lineage.py
    repository: https://github.com/andres-chirinos/bcb-data
  relations:
  - predicate: dct:spatial
    ref: wd:Q750
  - predicate: skos:related
    path: /datasets/estadisticas_semanales_bcb.md
  - predicate: skos:related
    path: /rules/extraccion_documental_familias.md
  - predicate: skos:relatedMatch
    ref: ine:datasets/familias_documentos_ine
---

# Familias de documentos tabulares del BCB

## Description & Domain Context

El portal del BCB publica boletines, reportes de tasas, estadísticas semanales,
balances monetarios, documentos del sistema de pagos y material administrativo.
El scraper descargó **1.345 archivos**; este dataset documenta su clasificación
en **32 familias tabulares** antes de la extracción de datos.

El catálogo es la entrada de dos pipelines:

* [bcb_families.py](../pipeline/bcb_families.md) asigna familia y decide qué
  archivos son procesables.
* [bcb_tidy_families.py](../pipeline/bcb_tidy_families.md) extrae las hojas a
  un panel tidy por familia (`datos.csv` en 29 familias y `datos.parquet` en las
  3 de mayor volumen).

## Cobertura

| Concepto | Cantidad |
| :--- | ---: |
| Archivos en el manifiesto | 1.345 |
| Archivos en el catálogo | 1.345 |
| Procesables | 1.266 |
| Formularios o plantillas excluidos | 7 |
| ODS duplicados de XLSX | 71 |
| Calendario editorial sin datos (`calendario_publicaciones`) | 1 |
| Familias tabulares | 32 |

*(Verificación: `1.266 + 7 + 71 + 1 = 1.345` archivos del manifiesto.)*

| Grupo | Procesables |
| :--- | ---: |
| Tasas y precios | 650 |
| Boletín estadístico | 226 |
| Sistema de pagos | 109 |
| Estadísticas semanales | 99 |
| Sector externo | 84 |
| Sector monetario | 56 |
| Balanza de pagos | 15 |
| Posición de inversión internacional | 16 |
| Otros (deuda, memoria, programa, resumen) | 11 |

## Data Dictionary & Semantic Anchors

* `familias_catalogo.csv` contiene una fila por archivo del manifiesto (`familia`,
  `procesar`, `es_formulario`, `motivo`, `archivo`, `relpath`, `extension`,
  `size_bytes`, `publicacion`, `requiere_conversion`, `duplicado`, `sha256` y
  `status_descarga`).
* `familias_resumen.json` resume los totales (incluyendo `calendarios_excluidos`)
  y el conteo por familia.
* `data/familias/catalogo_series.csv` consolida el índice de las **26.639 series**
  extraídas (cobertura `primera_fecha`/`ultima_fecha`, `n_observaciones`,
  `unidad`).
* `data/familias/resumen_familias_datos.json` agrega por familia los conteos de
  archivos, hojas extraídas (`hojas_ok`), filas (`1.564.523`) y series.

Consulte el [dataset de Estadísticas Semanales](estadisticas_semanales_bcb.md)
para las series del panel principal.

## Operational Interaction & Example Queries

```python
import pandas as pd

catalogo = pd.read_csv("data/familias_catalogo.csv")
print(catalogo.groupby("familia")["procesar"].apply(lambda s: (s == "si").sum()).sort_values(ascending=False))
```

```sql
-- Archivos procesables de la familia de tasas diarias
SELECT archivo, relpath, publicacion
FROM read_csv_auto('data/familias_catalogo.csv')
WHERE familia = 'tasas_diarias' AND procesar = 'si'
ORDER BY publicacion;
```

## Method, Scope & Biases

* **Cadencia de actualización:** el descubrimiento incremental y la
  reclasificación del catálogo (`02_documentos` + `03_familias`) se programan de
  forma **mensual** (día 5 de cada mes, `07:00 UTC` / `03:00 BOT`, vía
  `.github/workflows/update-bcb-documents-monthly.yml`). La normalización tidy de
  hojas Excel/ODS (`04_tidy/bcb_tidy_families.py`), que requiere `unpivotr` y
  LibreOffice (`soffice`), permanece como corrida manual por lote; la fotografía
  extraída actual corresponde al corte de noviembre de 2026 (`2026-11-16`/`17`).
* **Clasificación por ruta y nombre:** no inspecciona el contenido de cada
  archivo; un nombre atípico puede terminar en `otros_webdocs`.
* **Una familia por archivo:** un libro con varias tablas heterogéneas se
  asigna a la familia dominante de su ruta.
* **Duplicados por nombre base:** un ODS se excluye cuando existe un XLSX
  equivalente en el mismo directorio.
* **Calendario editorial:** se cataloga (`calendario_publicaciones`) pero no se
  procesa por no contener datos.
* **Artefactos de fechas fuera de rango (`709` series):** en el snapshot tidy
  actual, **709 de las 26.639 series** (`1.209` celdas de `primera_fecha`/
  `ultima_fecha`) registran fechas fuera de `[1950-01-01, 2026-12-31]`
  (`1900-01-01` hasta `2096-01-01`). En `sector_externo_deuda_externa` (7 series
  fuera de rango), **3** (`Capital`, `Interés`, `Pago total de Deuda Externa
  Bruta`, `2026-07-01..2028-07-01`) corresponden a proyecciones legítimas de
  vencimientos de deuda externa, mientras que las otras **4** (`COL_3`, `COL_5`,
  `COL_14`, `COL_15`) y el resto —concentrado en
  `sector_monetario_creditos_depositos_osd` (355), `boletin_estadistico`
  (172), `memoria_anual` (93) y `sector_monetario_balances_consolidados` (63)—
  provienen de números seriales de Excel o encabezados numéricos interpretados
  como fechas. Filtre explícitamente el rango de fechas al consumir estas
  familias (ver [regla de extracción documental](../rules/extraccion_documental_familias.md)).
* **Extracción posterior:** la calidad final depende de la detección de layout
  de cada hoja; revise `archivos.csv` y `series.csv` de la familia antes de
  usar los datos.
