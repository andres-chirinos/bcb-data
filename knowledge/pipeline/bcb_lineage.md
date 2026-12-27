---
type: Software Pipeline
title: bcb_lineage.py — linaje RAW → limpio con datamesh-sdk
description: Escribe el linaje de cada familia limpia (documentos crudos y scripts) en datapackage.json y lo valida con el
  grafo de datamesh-sdk.
resource: /pipeline/scripts/06_linaje/bcb_lineage.py
tags:
- python
- linaje
- datamesh
- prov-o
- bcb
- TLP:CLEAR
generated:
  by: process:bcb_lineage.py/1.0
  at: '2026-11-17T00:05:00-04:00'
verified:
- by: process:bcb_lineage.py/1.0
  at: '2026-11-17T00:05:00-04:00'
status: stable
stale_after: '2027-06-30T00:00:00Z'
sources:
- id: datamesh-sdk
  resource: https://github.com/datosbolivia/datamesh
  title: datamesh-sdk (DatasetLineageUseCase)
  author: org:datosbolivia
  last_modified: '2026-11-16T00:00:00Z'
executor:
  resource: /pipeline/scripts/06_linaje/bcb_lineage.py
attester:
  resource: /pipeline/scripts/06_linaje/bcb_lineage.py
x-odkn:
  lineage:
  - relation: prov:used
    path: /pipeline/bcb_archive.md
    engine: python
    job: bcb_lineage.py
    repository: https://github.com/andres-chirinos/bcb-data
  - relation: prov:used
    path: /pipeline/bcb_tidy_families.md
    engine: python
    job: bcb_lineage.py
    repository: https://github.com/andres-chirinos/bcb-data
  relations:
  - predicate: skos:related
    path: /datasets/familias_documentos_bcb.md
---

# bcb_lineage.py — linaje RAW → limpio con datamesh-sdk

## Description & Domain Context

Etapa 06. Por cada `data/familias/<familia>/datos.csv` (29 familias) o
`datos.parquet` (3 familias de mayor volumen: `estadisticas_semanales`,
`tasas_destino_credito_semanal` y `tasas_diarias`, que concentran el 57,3 % de
las filas) añade al [datapackage](../datapackage.json) un recurso
`familia_<familia>` con SHA-256, tamaño, filas y series, más un bloque
`lineage`:

* `sources`: un documento crudo por cada valor distinto de la columna `archivo`,
  con su SHA-256 y como `url` la captura de [bcb_archive.py](bcb_archive.md) o
  el respaldo en archive.org (con `--allow-original-fallback` admite caer a la
  URL original del BCB con aviso en `stderr` si falta respaldo).
* `transformations`: [bcb_families.py](bcb_families.md) y
  [bcb_tidy_families.py](bcb_tidy_families.md) con el hash de cada script.

Después construye el grafo con `DatasetLineageUseCase` de datamesh-sdk y falla si
algún recurso limpio no tiene origen aguas arriba. Consulta posterior:
`datamesh lineage bcb_estadisticas_semanales:familia_tasas_referencia`.

* Script: [scripts/06_linaje/bcb_lineage.py](scripts/06_linaje/bcb_lineage.py)
* SHA-256: `sha256:fdda17b351d610099724241e1d925ff53c6fab00c6b0a97d09a54c564068f79e`
* Dependencias: [scripts/06_linaje/requirements.txt](scripts/06_linaje/requirements.txt)

## Operational Interaction & Example Queries

```bash
python3 knowledge/pipeline/scripts/06_linaje/bcb_lineage.py
python3 knowledge/pipeline/scripts/06_linaje/bcb_lineage.py --mermaid linaje.mmd
```

| Opción | Efecto |
| :--- | :--- |
| `--package` | `datapackage.json` a actualizar. |
| `--docs` | Directorio con `manifiesto.csv` y `archivo.csv`. |
| `--familias` | Directorio de salidas por familia. |
| `--mermaid` | Escribe el grafo en Mermaid. |
| `--allow-original-fallback` | Permite usar la URL original del BCB con aviso cuando falta respaldo en `archivo.csv`. |

El paquete `datamesh` se instala desde `scripts/06_linaje/requirements.txt` (o
opcionalmente mediante la variable de entorno `DATAMESH_SDK` apuntando a un clon
local de `datamesh-sdk/bindings/python`).

## Data Dictionary & Semantic Anchors

Cada fuente usa `name` = ruta relativa del crudo, `url` = enlace Wayback, de IA
o original (con `--allow-original-fallback`), `hash` = `sha256:…`, `format` =
extensión y `description` = URL original.

## Methodology, Scope & Biases

* Idempotente: reemplaza los recursos `familia_*` y conserva el resto.
* Las fuentes salen de lo realmente usado (`archivo` en `datos.csv` o
  `datos.parquet`), no del catálogo completo.
* Estado actual: 32 recursos (`29` CSV y `3` Parquet), 1.144 fuentes crudas con
  respaldo permanente, grafo de 1.211 nodos y 2.290 aristas.

