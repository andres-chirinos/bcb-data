---
type: Rule
title: "No agregación directa entre denominaciones monetarias"
description: "Prohíbe sumar filas de distintas denominaciones (MN, ME, MVDOL, UFV, Total) e impone excluir partidas PRO MEMORIA de totales."
tags:
  - regla
  - moneda
  - calidad-de-datos
  - bcb
  - "TLP:CLEAR"
status: draft
generated:
  by: "antigravity/odkn-v0.4"
  at: "2026-12-27T02:46:00Z"
sources:
  - id: glosario-bcb
    resource: "/references/glosario.md"
    title: "Glosario monetario y macroeconómico del BCB"
  - id: limitaciones-bcb
    resource: "/references/limitaciones.md"
    title: "Limitaciones y advertencias de uso"
  - id: clasificacion-monedas
    resource: "/classifications/denominaciones_monetarias.md"
    title: "Denominaciones Monetarias del BCB"
x-odkn:
  labels:
    pref_label:
      es: "Regla de no agregación de denominaciones monetarias"
      en: "Monetary denomination non-additivity rule"
  relations:
    - predicate: skos:related
      path: /variables/moneda.md
    - predicate: skos:related
      path: /classifications/denominaciones_monetarias.md
    - predicate: skos:related
      path: /datasets/estadisticas_semanales_bcb.md
---

# No agregación directa entre denominaciones monetarias

Las series de [Estadísticas Semanales del BCB](../datasets/estadisticas_semanales_bcb.md) desagregan cada variable en distintas denominaciones (`MN`, `ME`, `MVDOL`, `UFV`, `MN, UFV`, `ME, MVDOL`, `Total` y partidas `PRO MEMORIA`).[^clasificacion-monedas]

## Regla operativa

1. **No sumar denominaciones distintas:** `MN`, `ME`, `MVDOL`, `UFV` y `Total` representan unidades de cuenta y coberturas diferentes; el agregado `Total` publicado por el BCB no siempre equivale a `MN + ME`.[^glosario-bcb][^limitaciones-bcb]
2. **Excluir partidas `PRO MEMORIA`:** Los registros cuya columna `moneda` comienza con `PRO MEMORIA` son partidas informativas y nunca deben sumarse al total de una variable ni de un sector.[^glosario-bcb][^limitaciones-bcb]
3. **Filtrado explícito en consultas:** Toda agregación por sector o variable debe fijar un filtro explícito sobre `moneda` (habitualmente `moneda = 'Total'` cuando existe) antes de calcular promedios o sumas.

[^glosario-bcb]: Definiciones de denominaciones en [references/glosario.md](../references/glosario.md).
[^limitaciones-bcb]: Advertencias sobre denominaciones no sumables en [references/limitaciones.md](../references/limitaciones.md).
[^clasificacion-monedas]: Lista controlada en [classifications/denominaciones_monetarias.md](../classifications/denominaciones_monetarias.md).
