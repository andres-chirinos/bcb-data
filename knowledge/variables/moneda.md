---
type: Variable
title: "Denominación Monetaria (`moneda`)"
description: "Definición semántica Contract-First del campo moneda en series_long.csv enlazada al contrato físico y a la clasificación de denominaciones del BCB."
resource: "/datapackage.json#series_long/moneda"
tags:
  - variable
  - moneda
  - bcb
  - "TLP:CLEAR"
status: draft
generated:
  by: "antigravity/odkn-v0.4"
  at: "2026-12-13T04:25:00Z"
sources:
  - id: contrato-dp
    resource: "/datapackage.json"
    title: "Frictionless Data Package de Estadísticas Semanales del BCB"
  - id: clasificacion-monedas
    resource: "/classifications/denominaciones_monetarias.md"
    title: "Denominaciones Monetarias del BCB"
  - id: limitaciones-bcb
    resource: "/references/limitaciones.md"
    title: "Limitaciones y advertencias de uso"
x-odkn:
  labels:
    pref_label:
      es: "Denominación monetaria"
      en: "Monetary denomination"
  relations:
    - predicate: dct:conformsTo
      path: /classifications/denominaciones_monetarias.md
    - predicate: skos:related
      path: /references/glosario.md
    - predicate: skos:related
      path: /rules/no_sumar_denominaciones.md
---

# Denominación Monetaria (`moneda`)

Identifica la denominación monetaria o partida informativa asociada a cada observación en [series_long.csv](../resources/series_long.md).[^contrato-dp]

El tipo físico y las restricciones residen exclusivamente en los contratos de Plano 0 (`/datapackage.json` y `/resources/series_long.schema.json`). El conjunto controlado de valores válidos se documenta en [Denominaciones Monetarias del BCB](../classifications/denominaciones_monetarias.md).[^clasificacion-monedas]

## Advertencias analíticas

* No sume filas de distintas denominaciones (`MN`, `ME`, `MVDOL`, `UFV`, `Total`) sin verificar la definición en [Glosario monetario y macroeconómico](../references/glosario.md).[^limitaciones-bcb]
* Excluya las partidas `PRO MEMORIA` al calcular totales agregados.[^limitaciones-bcb]

[^contrato-dp]: Esquema físico del recurso `series_long` en `datapackage.json`.
[^clasificacion-monedas]: Lista controlada de denominaciones observadas en el BCB.
[^limitaciones-bcb]: Advertencias de agregación en [references/limitaciones.md](../references/limitaciones.md).
