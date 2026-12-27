---
type: Variable
title: "Fecha Normalizada ISO (`fecha_iso`)"
description: "Definición semántica Contract-First del campo fecha_iso en series_long.csv como clave temporal ordenable ISO 8601."
resource: "/datapackage.json#series_long/fecha_iso"
tags:
  - variable
  - fecha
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
      es: "Fecha de corte ISO 8601"
      en: "ISO 8601 observation date"
  relations:
    - predicate: skos:related
      path: /datasets/estadisticas_semanales_bcb.md
    - predicate: skos:related
      path: /rules/cobertura_y_unidades_bcb.md
---

# Fecha Normalizada ISO (`fecha_iso`)

Representa la fecha de corte de cada observación en [series_long.csv](../resources/series_long.md) normalizada a formato `YYYY-MM-DD` a partir de la cadena original `fecha` (`d/m/aaaa`, sin ceros a la izquierda) entregada por el API del BCB.[^contrato-dp]

El tipo físico reside exclusivamente en los contratos de Plano 0 (`/datapackage.json` y `/resources/series_long.schema.json`).

## Advertencias longitudinales

* **Grano temporal mixto y ventana móvil:** las fechas combinan cierres **anuales** (`1987–1988`), cierres **mensuales** (`1989` en adelante) y una **ventana móvil semanal/diaria** en el tramo más reciente que el BCB colapsa a cierre de mes al concluir cada mes. Antes de calcular promedios anuales, deduplique a la última observación de cada mes (`date_trunc('month', fecha_iso)`).[^limitaciones-bcb]
* **Cobertura desigual:** no todas las series cubren todos los cortes temporales disponibles desde `1987-12-31`, y las filas con valor nulo se omiten.[^limitaciones-bcb]
* Utilice siempre `fecha_iso` (en lugar de `fecha`) para ordenar, unir o calcular ventanas temporales.[^limitaciones-bcb]

[^contrato-dp]: Esquema físico del recurso `series_long` en `datapackage.json`.
[^limitaciones-bcb]: Cobertura irregular, grano mixto y nulos implícitos en [references/limitaciones.md](../references/limitaciones.md).
