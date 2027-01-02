---
type: Reference
title: Glosario monetario y macroeconómico
description: Definiciones de denominaciones, agregados y términos usados por el BCB.
tags:
- glosario
- macroeconomia
- bcb
- TLP:CLEAR
generated:
  by: process:okf_build.py/1.0
  at: '2026-11-16T20:42:27-04:00'
verified:
- by: process:bcb_scraper.py/1.0
  at: '2026-11-16T20:42:27-04:00'
status: stable
stale_after: '2027-06-30T00:00:00Z'
sources:
- id: panel-bcb
  resource: https://www.bcb.gob.bo/bcb_estadisticas/index.php
  title: Panel de Estadísticas Semanales del BCB
  author: org:bcb-bolivia
  last_modified: '2026-12-24T00:00:00Z'
- id: api-bcb
  resource: https://www.bcb.gob.bo/bcb_estadisticas/api.php?v=4.0.5
  title: API JSON de Estadísticas Semanales (v=4.0.5)
  author: org:bcb-bolivia
  last_modified: '2026-12-24T00:00:00Z'
x-odkn:
  labels:
    pref_label:
      es: Glosario monetario y macroeconómico del BCB
      en: BCB monetary and macroeconomic glossary
  relations:
  - predicate: skos:related
    path: /datasets/estadisticas_semanales_bcb.md
  - predicate: skos:related
    path: /classifications/denominaciones_monetarias.md
---

# Glosario monetario y macroeconómico

## Denominaciones

La lista controlada completa de los **10 códigos observados** (con vigencias `valid_from`) reside en [denominaciones_monetarias.csv](../classifications/denominaciones_monetarias.csv) ([concepto ODKN](../classifications/denominaciones_monetarias.md)):

| Término | Significado |
| :--- | :--- |
| `MN` | Moneda nacional (boliviano). |
| `ME` | Moneda extranjera, principalmente dólares estadounidenses. |
| `MVDOL` | Unidad de cuenta indexada al dólar estadounidense mantenida por el BCB. |
| `UFV` | Unidad de Fomento de Vivienda, unidad indexada a la inflación. |
| `MN, UFV` | Combinación publicada por el BCB que agrupa operaciones en `MN` y `UFV`. |
| `ME, MVDOL` | Combinación publicada por el BCB que agrupa operaciones en `ME` y `MVDOL`. |
| `Total` | Agregado publicado por el BCB; no siempre equivale a `MN + ME`. |
| `PRO MEMORIA MN` / `ME` / `ME + MVDOL` | Partidas informativas por denominación que no forman parte del total. |

## Agregados, precios, reservas y sectores

| Término | Significado |
| :--- | :--- |
| `M1`, `M2`, `M3` vs `M1'`, `M2'`, `M3'` | Los agregados sin prima (`M1`, `M2`, `M3`) corresponden únicamente a **Moneda Nacional (`MN`)**; los agregados con prima (`M1'`, `M2'`, `M3'`) incluyen todas las denominaciones (`MN + ME + MVDOL + UFV`). `M1'` es el medio circulante ampliado (billetes, monedas y depósitos a la vista); `M2'` añade depósitos de ahorro y a plazo; `M3'` incorpora otros pasivos del sistema financiero. |
| `M1/M1'`, `M2/M2'`, `M3/M3'` | Ratios de **bolivianización** de los agregados monetarios (proporción en moneda nacional respecto al agregado total ampliado). |
| `Base Monetaria` | Billetes y monedas en circulación más reservas bancarias. |
| `SPNF` | Sector Público No Financiero. |
| `TGN` | Tesoro General de la Nación. |
| `RIB` vs `RIN` | **Reservas Internacionales Brutas (`RIB`)** son los activos externos brutos en poder del BCB (oro, divisas, DEG y posición con el FMI); **Reservas Internacionales Netas (`RIN`)** descuentan las obligaciones de reservas de corto plazo (y el BCB publica además *RIN incluyendo obligaciones relativas al oro*). No deben intercambiarse como sinónimos. |
| `DEG` | Derechos Especiales de Giro del FMI. |
| `Valor referencial del dólar` | Cotización referencial de compra/venta del dólar estadounidense publicada por el BCB entre diciembre de 2025 y mayo de 2026 junto al tipo de cambio oficial y del Bolsín, antes de la transición de junio de 2026 hacia la serie *Tipo de Cambio Oficial*. |
| `ITCR` | Índice de Tipo de Cambio Real (base diciembre `2022 = 100`), indicador de competitividad cambiaria real multilateral. |
| `Inflación núcleo` vs `Inflación subyacente` | Medidas de tendencia inflacionaria del IPC (`2016 = 100`) que excluyen componentes volátiles o regulados (alimentos perecederos y energía) mediante criterios estadísticos o de exclusión fija definidos por el BCB/INE. |
| `OSD` | Otras Sociedades de Depósito (bancos múltiples, PYME, cooperativas y entidades de intermediación financiera distintas del banco central; usado en nombres de familias documentales). |
| `Encaje Legal` | Reservas obligatorias que los bancos mantienen en el BCB. |
| `Reporto` | Operación de venta con pacto de recompra usada para proveer liquidez. |
| `Bolsín` | Mecanismo de subasta de dólares del BCB al sistema financiero. |
| `Bolivianización` | Proporción de depósitos, créditos o agregados monetarios denominados en moneda nacional (`MN`). |

## Convenciones de este bundle

* `fecha` conserva la cadena original del API en formato `d/m/aaaa` (sin ceros
  a la izquierda); `fecha_iso` es la fecha ISO 8601 (`aaaa-mm-dd`, tipo `date`)
  ordenable.
* `delta = valor - anterior` en `kpis_long.csv`; `anterior` depende del corte y
  la variación (y queda vacío si no existe período base comparable).
* Las filas con valor nulo se omiten; una serie puede empezar después de 1987.
