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
2. **Exclusiones explícitas (sin descarte silencioso):** Se marcan con `procesar = no` los 7 formularios/plantillas, el calendario editorial y los 71 archivos `.ods` duplicados cuando existe un `.xlsx` equivalente en el mismo directorio.[^familias-dataset]
3. **Verificación de layout antes del análisis:** Como la detección de layouts (`long`, `wide`, `category`) es heurística, contraste siempre `archivos.csv` y `series.csv` de cada familia antes de agregar sus observaciones.[^familias-dataset][^limitaciones-bcb]

[^familias-dataset]: Reglas de cobertura y exclusión en [datasets/familias_documentos_bcb.md](../datasets/familias_documentos_bcb.md).
[^limitaciones-bcb]: Advertencias de extracción documental en [references/limitaciones.md](../references/limitaciones.md).
