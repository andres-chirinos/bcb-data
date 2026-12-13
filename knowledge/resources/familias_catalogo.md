---
type: Tabular Resource
title: familias_catalogo.csv — catálogo de documentos BCB
description: Una fila por archivo descargado, con familia, estado de procesamiento y metadatos de descarga.
resource: /data/familias_catalogo.csv
tags:
- csv
- catalogo
- bcb
- clasificacion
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
  last_modified: '2026-11-16T00:00:00Z'
x-odkn:
  labels:
    pref_label:
      es: Catálogo de familias documentales BCB
      en: BCB document families catalog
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
    path: /resources/familias_catalogo.schema.json
    sha256: ac83d10cf78479038ad7eda872be5f17804db4041e0567fcdffa4f0fa2cbc968
    format: json
  distributions:
  - path: /data/familias_catalogo.csv
    sha256: 77bffb705fb532d2a00e4b3af9072ff631026035f9aa56f70bae0adfc214a9f1
    format: csv
    media_type: text/csv
    byte_size: 290384
  lineage:
  - relation: prov:wasDerivedFrom
    path: /datasets/familias_documentos_bcb.md
  - relation: prov:wasGeneratedBy
    path: /pipeline/bcb_families.md
    engine: python
    job: bcb_families.py
    repository: https://github.com/andres-chirinos/bcb-data
  relations:
  - predicate: skos:broader
    path: /datasets/familias_documentos_bcb.md
  - predicate: dct:spatial
    ref: wd:Q750
---

# familias_catalogo.csv

## Description & Domain Context

Catálogo de entrada del normalizador. Contiene los 1.345 archivos del
manifiesto, la familia asignada y las banderas de exclusión. Es la fuente para
decidir qué archivos procesa [bcb_tidy_families.py](../pipeline/bcb_tidy_families.md).

* Filas: **1.345**
* Columnas: **13**
* Tamaño: **290.384 bytes**
* SHA-256: `sha256:77bffb705fb532d2a00e4b3af9072ff631026035f9aa56f70bae0adfc214a9f1`

## Data Dictionary & Semantic Anchors

| Columna | Tipo | Descripción |
| :--- | :--- | :--- |
| `familia` | string | Familia tabular; vacía para formularios. |
| `procesar` | string | `si` o `no`. |
| `es_formulario` | string | `si` para formularios o plantillas. |
| `motivo` | string | Razón de exclusión. |
| `archivo` | string | Nombre del archivo. |
| `relpath` | string | Ruta relativa al corpus. |
| `extension` | string | Extensión del archivo. |
| `size_bytes` | integer | Tamaño descargado. |
| `publicacion` | date | Fecha de publicación inferida. |
| `requiere_conversion` | string | `si` para XLS/XLSB/ODS. |
| `duplicado` | string | `si` para ODS duplicado. |
| `sha256` | string | Hash del archivo. |
| `status_descarga` | string | Estado del manifiesto. |

## Operational Interaction & Example Queries

```sql
-- Familias con más archivos procesables
SELECT familia, count(*) AS archivos
FROM read_csv_auto('data/familias_catalogo.csv')
WHERE procesar = 'si'
GROUP BY familia
ORDER BY archivos DESC;
```

## Archivo

* [familias_catalogo.csv](../data/familias_catalogo.csv)
