---
type: Rule
title: "Cobertura temporal irregular, unidades ausentes y rupturas estructurales"
description: "Documenta la ausencia de unidades explícitas en el API, la omisión de nulos implícitos y los cambios de régimen desde 1987."
tags:
  - regla
  - series-temporales
  - calidad-de-datos
  - bcb
  - "TLP:CLEAR"
status: draft
generated:
  by: "antigravity/odkn-v0.4"
  at: "2026-12-27T02:46:00Z"
sources:
  - id: limitaciones-bcb
    resource: "/references/limitaciones.md"
    title: "Limitaciones y advertencias de uso"
  - id: dataset-bcb
    resource: "/datasets/estadisticas_semanales_bcb.md"
    title: "Estadísticas Semanales del Banco Central de Bolivia"
x-odkn:
  labels:
    pref_label:
      es: "Regla de cobertura temporal, unidades y rupturas estructurales BCB"
      en: "BCB temporal coverage, units, and structural breaks rule"
  relations:
    - predicate: skos:related
      path: /variables/fecha_iso.md
    - predicate: skos:related
      path: /variables/valor.md
    - predicate: skos:related
      path: /datasets/estadisticas_semanales_bcb.md
---

# Cobertura temporal irregular, unidades ausentes y rupturas estructurales

El consumo longitudinal de [series_long.csv](../resources/series_long.md) requiere respetar cinco restricciones observadas en el panel del BCB:[^dataset-bcb][^limitaciones-bcb]

## Regla operativa

1. **Unidades ausentes en el API:** El endpoint JSON del BCB no devuelve metadatos de unidad por variable (millones de bolivianos, millones de dólares, porcentajes o índices); no compare magnitudes absolutas entre variables heterogéneas sin confirmar su unidad en los boletines del BCB.[^limitaciones-bcb]
2. **Grano temporal mixto y ventana móvil:** Las series combinan cierres **anuales** (`1987–1988`), cierres **mensuales** (`1989` en adelante) y una **ventana móvil semanal/diaria** en el tramo más reciente que el BCB colapsa a cierre mensual cuando cierra el mes. Deduplique siempre al último dato de cada mes antes de calcular promedios anuales.[^dataset-bcb][^limitaciones-bcb]
3. **Nulos implícitos y cobertura desigual:** Las filas sin dato se omiten en `series_long.csv`; no todas las series cubren el rango completo desde `1987-12-31`.[^limitaciones-bcb]
4. **Clave temporal obligatoria:** Ordene y cruce siempre mediante `fecha_iso` (`YYYY-MM-DD`) y nunca mediante la cadena textual `fecha` (`d/m/aaaa`, sin ceros a la izquierda).[^limitaciones-bcb]
5. **Rupturas estructurales y transición cambiaria de mayo/junio de 2026:** Las series desde 1987 atraviesan cambios de régimen monetario y cambiario. En particular, el sector histórico *Tipos de cambio y valor referencial del dólar estadounidense* concluye el `2026-05-31` y el nuevo sector *Tipo de Cambio Oficial* inicia el `2026-06-30`; no empalme ambas series sin documentar el quiebre de régimen y considere esperables los valores vacíos en KPI `interanual` para series con menos de 12 meses de historia. Use `kpis_long.csv` solo para coyuntura y `series_long.csv` para evolución histórica.[^dataset-bcb][^limitaciones-bcb]

[^limitaciones-bcb]: Restricciones documentadas en [references/limitaciones.md](../references/limitaciones.md).
[^dataset-bcb]: Metodología y cobertura en [datasets/estadisticas_semanales_bcb.md](../datasets/estadisticas_semanales_bcb.md).
