---
type: Variable
title: "Valor Observado de la Serie (`valor`)"
description: "Definición semántica Contract-First del campo valor en series_long.csv, con advertencia sobre unidades ausentes y rupturas estructurales."
resource: "/datapackage.json#series_long/valor"
tags:
  - variable
  - valor
  - series-temporales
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
  - id: limitaciones-bcb
    resource: "/references/limitaciones.md"
    title: "Limitaciones y advertencias de uso"
x-odkn:
  labels:
    pref_label:
      es: "Valor observado de la serie"
      en: "Observed series value"
  relations:
    - predicate: skos:related
      path: /datasets/estadisticas_semanales_bcb.md
    - predicate: skos:related
      path: /rules/cobertura_y_unidades_bcb.md
---

# Valor Observado de la Serie (`valor`)

Magnitud numérica reportada por el BCB para una combinación específica de `(sector, variable, moneda, fecha_iso)` en [series_long.csv](../resources/series_long.md).[^contrato-dp]

El tipo físico reside exclusivamente en los contratos de Plano 0 (`/datapackage.json` y `/resources/series_long.schema.json`).

## Advertencias analíticas

* El API del BCB no entrega unidades explícitas por variable; verifique la definición de cada indicador antes de comparar magnitudes.[^limitaciones-bcb]
* Puede tomar valores negativos (por ejemplo, cuentas de depósitos o saldos netos) y las filas con valor nulo se omiten.[^limitaciones-bcb]
* Las series desde 1987 atraviesan cambios de régimen monetario y cambiario, por lo que las comparaciones de muy largo plazo requieren cautela.[^limitaciones-bcb]

[^contrato-dp]: Esquema físico del recurso `series_long` en `datapackage.json`.
[^limitaciones-bcb]: Advertencias sobre unidades, valores nulos y rupturas estructurales en [references/limitaciones.md](../references/limitaciones.md).
