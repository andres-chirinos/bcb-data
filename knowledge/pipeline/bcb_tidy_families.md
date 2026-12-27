---
type: Software Pipeline
title: bcb_tidy_families.py — normalización de familias BCB
description: Extrae y normaliza hojas de cálculo del BCB a un esquema tidy por familia usando unpivotr, con detección de layouts
  long, wide y category.
resource: /pipeline/scripts/04_tidy/bcb_tidy_families.py
tags:
- python
- etl
- unpivotr
- tidy-data
- bcb
- TLP:CLEAR
generated:
  by: process:bcb_tidy_families.py/1.0
  at: '2026-11-16T23:01:50-04:00'
verified:
- by: process:bcb_tidy_families.py/1.0
  at: '2026-11-16T23:01:50-04:00'
status: stable
stale_after: '2027-06-30T00:00:00Z'
sources:
- id: portal-bcb
  resource: https://www.bcb.gob.bo/
  title: Portal del Banco Central de Bolivia
  author: org:bcb-bolivia
  last_modified: '2026-11-16T00:00:00Z'
executor:
  resource: /pipeline/scripts/04_tidy/bcb_tidy_families.py
attester:
  resource: /pipeline/scripts/04_tidy/bcb_tidy_families.py
x-odkn:
  lineage:
  - relation: prov:used
    path: /resources/familias_catalogo.md
    engine: python
    job: bcb_tidy_families.py
    repository: https://github.com/andres-chirinos/bcb-data
  relations:
  - predicate: skos:related
    path: /datasets/familias_documentos_bcb.md
---

# bcb_tidy_families.py — normalización de familias BCB

## Description & Domain Context

Este pipeline toma el catálogo generado por `bcb_families.py`, abre cada archivo procesable con
`WorkbookGrid` de `unpivotr`, detecta el layout de cada hoja y produce un
panel tidy. Los XLS, XLSB y ODS se convierten primero a XLSX con LibreOffice
(`soffice`) en una caché local.

* Script: [scripts/04_tidy/bcb_tidy_families.py](scripts/04_tidy/bcb_tidy_families.py)
* Dependencias: [requirements-familias.txt](scripts/04_tidy/requirements-familias.txt)
  (`pandas`, `pyarrow`, `openpyxl`, `xlrd`, `odfpy`), LibreOffice (`soffice`) y
  `unpivotr` (instalado en el entorno o apuntado mediante la variable de entorno
  `UNPIVOTR_SRC`).
* SHA-256: `sha256:c3712d113b663c3e2ac71ffebb3509c40b8db530d68895c5ec48f4f4899af651`

## Operational Interaction & Example Queries

```bash
# Prueba con dos archivos por familia
python3 knowledge/pipeline/scripts/04_tidy/bcb_tidy_families.py \
  --out ./tmp-bcb-prueba \
  --max-archivos 2

# Una familia concreta, sin reconvertir archivos
python3 knowledge/pipeline/scripts/04_tidy/bcb_tidy_families.py \
  --familias tasas_diarias \
  --out knowledge/data/familias \
  --sin-conversion

# Reanudar y forzar reprocesamiento de una familia
python3 knowledge/pipeline/scripts/04_tidy/bcb_tidy_families.py --out knowledge/data/familias --force --familias boletin_estadistico
```

| Opción | Efecto |
| :--- | :--- |
| `--docs` | Corpus descargado (por defecto `knowledge/data/documentos`). |
| `--catalogo` | Catálogo CSV de entrada. |
| `--out` | Directorio raíz de salida. |
| `--familias` | Lista separada por comas; vacío significa todas. |
| `--excluir-familias` | Familias a omitir. |
| `--max-archivos` | Límite de archivos por familia; útil para pruebas. |
| `--min-valores` | Mínimo de filas para aceptar una hoja (por defecto 8). |
| `--cache` | Directorio de XLSX convertidos. |
| `--sin-conversion` | No convierte XLS/XLSB/ODS. |
| `--no-resume` | Ignora salidas previas. |
| `--force` | Borra la salida de la familia antes de procesar. |
| `--guardar-partes` | Guarda un CSV por archivo/hoja en `partes/`. |
| `--reclasificar` | Recalcula el catálogo antes de procesar. |
| `--dry-run` | Muestra el plan sin extraer datos. |
| `--verbose` | Registra cada hoja procesada. |

## Estrategia de extracción

1. **`long`**: una fila por período; detecta columnas de fecha/año y etiquetas
   laterales. Es el modo de `tasas_referencia`, `boletin_estadistico` o
   `30 DC S`.
2. **`wide`**: los períodos están en los encabezados de columna y las series
   en las filas. Es el modo de `estadisticas_semanales`, `sector_externo` y
   varios balances.
3. **`category`**: tablas de corte transversal sin fecha por fila; usan la
   fecha de publicación como período. Es el modo de `posicion_inversion_internacional`
   y de varios cuadros de comercio.

El detector prefiere `wide` cuando hay una fila con muchos períodos y un
abanico ancho de columnas; en caso contrario prueba `long` y luego `category`.
Los encabezados combinados se leen con `WorkbookGrid` (no en modo `read_only`)
para no perder `merged_ranges`.

## Data Dictionary & Semantic Anchors

Cada familia produce `datos.csv` (**29 familias**, `668.591` filas) o
`datos.parquet` comprimido con `zstd` cuando el CSV supera `45 MiB` (**3
familias de mayor volumen**: `estadisticas_semanales`,
`tasas_destino_credito_semanal` y `tasas_diarias`, con `895.932` filas =
**57,3 %** del total) con este esquema:

| Columna | Descripción |
| :--- | :--- |
| `familia` | Familia asignada por `bcb_families.py`. |
| `archivo` | Ruta relativa del archivo. |
| `hoja` | Hoja de cálculo de origen. |
| `serie_id` | Identificador estable: familia + nombre normalizado de la serie. |
| `serie` | Etiqueta jerárquica legible de la serie. |
| `fecha` | Fecha ISO (`AAAA-MM-DD`) o período normalizado. |
| `periodo` | Período original o etiqueta de la tabla. |
| `valor` | Valor numérico limpio. |
| `unidad` | Unidad detectada o unidad por defecto de la familia. |
| `publicacion` | Fecha de publicación del archivo. |
| `metodo` | `long`, `wide` o `category`. |
| `fila` / `columna` | Coordenadas de la celda de origen. |

Cada familia genera además:

| Ruta | Contenido |
| :--- | :--- |
| `datos.csv` o `datos.parquet` | Panel tidy completo de la familia (`datos.parquet` en las 3 familias > 45 MiB). |
| `series.csv` | Una fila por `serie_id` con cobertura y número de observaciones. |
| `archivos.csv` | Estado, filas y método por archivo/hoja (UTF-8 sin BOM, LF). |
| `resumen.json` | Conteos de la familia (`hojas_ok` cuenta todas las hojas extraídas con `filas > 0`). |

En la raíz de salida se escriben `catalogo_series.csv` y
`resumen_familias_datos.json`. La corrida completa se guarda en
`data/familias/`, porque su volumen es mucho mayor que el catálogo. La
ejecución actual produjo 32 familias, 1.564.523 filas y 26.639 series, con 0
errores de extracción.

## Methodology, Scope & Biases

* **Detección heurística:** el layout se infiere por densidad de números,
  períodos y etiquetas. Hojas con varios cuadros apilados o gráficos pueden
  requerir revisión manual.
* **Hojas vacías o de notas:** se omiten mediante `SKIP_SHEET` y el umbral
  `--min-valores` (conectado directamente en `extract_sheet`).
* **Duplicados:** la clave `serie_id + fecha` conserva la última publicación;
  esto evita repetir la misma observación entre ediciones del mismo reporte.
* **Unidades:** se buscan leyendas entre paréntesis; si no aparecen, se usan
  valores por defecto para tasas y precios. No debe asumirse que toda la
  familia comparte unidad.
* **Fechas y cota temporal:** se normalizan meses, trimestres, semanas y fechas
  con texto español y se rechazan fechas fuera del rango plausible `[1950, 2035]`
  (conservando proyecciones legítimas de deuda externa mientras se evitan
  seriales de Excel como `1900` o `2096` en futuras re-extracciones). Para el
  snapshot de noviembre de 2026 ya publicado, consulte las 709 series con fechas
  fuera de rango documentadas en [extraccion_documental_familias.md](../rules/extraccion_documental_familias.md).
* **Cobertura:** no todas las series cubren el mismo rango; use `series.csv`
  para revisar `primera_fecha`, `ultima_fecha` y `n_observaciones`.
* **Calidad:** antes de analizar una familia, revise `archivos.csv` y una
  muestra de `datos.csv`/`datos.parquet`; las hojas `G1/G2` del boletín y los
  archivos históricos de estadísticas semanales son casos conocidos de baja
  calidad.
