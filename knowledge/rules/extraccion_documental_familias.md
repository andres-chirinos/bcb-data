---
type: Rule
title: "Heurística de clasificación y extracción de familias documentales"
description: "Documenta las reglas de clasificación por ruta/nombre, exclusión de formularios y deduplicación de ODS en las 32 familias tabulares."
tags:
  - regla
  - familias
  - documentos
  - calidad-de-datos
  - bcb
  - "TLP:CLEAR"
status: draft
generated:
  by: "antigravity/odkn-v0.4"
  at: "2026-12-27T02:46:00Z"
sources:
  - id: familias-dataset
    resource: "/datasets/familias_documentos_bcb.md"
    title: "Familias de documentos tabulares del BCB"
  - id: limitaciones-bcb
    resource: "/references/limitaciones.md"
    title: "Limitaciones y advertencias de uso"
x-odkn:
  labels:
    pref_label:
      es: "Regla de clasificación y extracción de familias documentales BCB"
      en: "BCB document families classification and extraction rule"
  relations:
    - predicate: skos:related
      path: /datasets/familias_documentos_bcb.md
    - predicate: skos:related
      path: /resources/familias_catalogo.md
    - predicate: skos:related
      path: /pipeline/bcb_families.md
    - predicate: skos:related
      path: /pipeline/bcb_tidy_families.md
---

# Heurística de clasificación y extracción de familias documentales

El corpus documental del portal del BCB reúne 1.345 hojas de cálculo organizadas en 32 familias tabulares mediante [bcb_families.py](../pipeline/bcb_families.md) y normalizadas por [bcb_tidy_families.py](../pipeline/bcb_tidy_families.md).[^familias-dataset]

## Regla operativa

1. **Clasificación por ruta y nombre:** La asignación de familia se basa en la ruta y el nombre del archivo sin inspeccionar previamente el contenido de las celdas; libros con varias tablas heterogéneas quedan bajo la familia dominante de su ruta.[^familias-dataset]
2. **Exclusiones explícitas (sin descarte silencioso):** Se marcan con `procesar = no` los 7 formularios/plantillas, el 1 calendario editorial (`calendario_publicaciones`) y los 71 archivos `.ods` duplicados cuando existe un `.xlsx` equivalente en el mismo directorio (`1.266 + 7 + 71 + 1 = 1.345`).[^familias-dataset]
3. **Verificación de layout antes del análisis:** Como la detección de layouts (`long`, `wide`, `category`) es heurística, contraste siempre `archivos.csv` y `series.csv` de cada familia antes de agregar sus observaciones.[^familias-dataset][^limitaciones-bcb]
4. **Filtro obligatorio de fechas fuera de rango (`709` series en el snapshot actual):** En el snapshot extraído de noviembre de 2026 existen **709 de 26.639 series** (`1.209` celdas de `primera_fecha`/`ultima_fecha`) con fechas entre `1900-01-01` y `2096-01-01`. En `sector_externo_deuda_externa` (7 series fuera de rango), **3** (`Capital`, `Interés`, `Pago total de Deuda Externa Bruta`, con cobertura `2026-07-01` a `2028-07-01`) corresponden a proyecciones legítimas de vencimientos de deuda externa, mientras que las otras **4** (`COL_3`, `COL_5`, `COL_14`, `COL_15`) son falsos positivos de `1900`–`2096` al igual que el resto de las series fuera de rango —concentradas en `sector_monetario_creditos_depositos_osd` (355), `boletin_estadistico` (172), `memoria_anual` (93), `sector_monetario_balances_consolidados` (63), `sector_externo_comercio_bienes` (7), `sector_monetario_indicadores` (6), `resumen_cifras` (4) y `sector_externo_otras_variables` (2)— originadas por seriales de Excel o encabezados numéricos. Aplique cotas temporales plausibles (p. ej. `[1950-01-01, 2026-12-31]` para series históricas o hasta `2035` para cronogramas de deuda); `bcb_tidy_families.py` incorpora ahora la cota `[1950, 2035]` para futuras re-extracciones.[^familias-dataset][^limitaciones-bcb]

[^familias-dataset]: Reglas de cobertura y exclusión en [datasets/familias_documentos_bcb.md](../datasets/familias_documentos_bcb.md).
[^limitaciones-bcb]: Advertencias de extracción documental en [references/limitaciones.md](../references/limitaciones.md).
