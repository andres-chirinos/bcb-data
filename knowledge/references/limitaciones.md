---
type: Reference
title: Limitaciones y advertencias de uso
description: Sesgos, cobertura irregular, revisiones y precauciones analíticas.
tags:
- limitaciones
- calidad-de-datos
- advertencias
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
  last_modified: '2026-12-18T00:00:00Z'
- id: api-bcb
  resource: https://www.bcb.gob.bo/bcb_estadisticas/api.php?v=4.0.5
  title: API JSON de Estadísticas Semanales (v=4.0.5)
  author: org:bcb-bolivia
  last_modified: '2026-12-18T00:00:00Z'
x-odkn:
  relations:
  - predicate: skos:related
    path: /datasets/estadisticas_semanales_bcb.md
  - predicate: skos:related
    path: /datasets/familias_documentos_bcb.md
---

# Limitaciones y advertencias de uso

1. **Cadencia de actualización diferenciada.** El panel del API (`01_api`) se
   actualiza automáticamente cada semana vía `.github/workflows/update-bcb-weekly.yml`
   (sábados `06:00 UTC` / `02:00 BOT`), sobrescribiendo la fotografía completa
   para propagar revisiones históricas del BCB. El descubrimiento y catálogo de
   documentos (`02_documentos` + `03_familias`) se programa mensualmente (día 5,
   `07:00 UTC` / `03:00 BOT`), mientras que la normalización tidy (`04_tidy`,
   dependiente de `unpivotr` y LibreOffice) se ejecuta manualmente por lote.
2. **Grano temporal mixto y ventana móvil.** Las series del API combinan cortes
   anuales (`1987–1988`), cierres mensuales (`1989+`) y una ventana móvil
   semanal/diaria en el tramo más reciente que el BCB colapsa a cierre mensual
   cuando termina cada mes. No todas las series cubren todos los cortes
   disponibles; use `fecha_iso`, verifique nulos implícitos y deduplique a cierre
   mensual antes de promediar por año.
3. **Denominaciones no sumables.** `MN`, `ME`, `MVDOL`, `UFV`, sus combinaciones
   y `Total` miden conceptos distintos. No agregue denominaciones sin revisar el
   [glosario](glosario.md) y la [clasificación controlada](../classifications/denominaciones_monetarias.md).
4. **Partidas `PRO MEMORIA`.** Son informativas y no deben sumarse al total.
5. **Unidades ausentes.** El API no expone unidades por variable; consulte la
   definición del indicador antes de comparar magnitudes.
6. **KPI no históricos y fechas heterogéneas.** `kpis_long.csv` contiene el
   último dato según corte y sector (sectores discontinuados conservan su última
   fecha histórica y variaciones `interanual` quedan vacías cuando la serie tiene
   menos de 12 meses); para análisis temporal use `series_long.csv`.
7. **Rupturas estructurales y transición cambiaria (mayo/junio 2026).** La serie
   arranca en 1987 e incluye cambios de régimen monetario y cambiario, incluida
   la finalización del sector *Tipos de cambio y valor referencial del dólar
   estadounidense* (`2026-05-31`) y el inicio de *Tipo de Cambio Oficial*
   (`2026-06-30`); las comparaciones de largo plazo requieren cautela.
8. **Dependencia del portal, WAF y nombres literales del API.** El token, los
   nombres de sectores/variables y las reglas WAF del portal pueden cambiar sin
   aviso (por ejemplo, el BCB corrigió en diciembre de 2026 la errata
   `'Precios y tasas de intéres'` y espacios dobles/finales en dos variables de
   transferencias; además, el WAF del BCB devuelve HTTP 403 ante peticiones
   `action=series` con el patrón `(2016=100)`, por lo que `bcb_scraper.py`
   recupera automáticamente esos 3 índices de precios combinando
   `datos-banco-central-anual.js` y `action=resumen`, registrando el aviso en
   `manifest.json`).
9. **Extracción documental heurística.** Las familias se clasifican por ruta y
   nombre, y los layouts se infieren por densidad de datos. Hojas con varios
   cuadros apilados, gráficos o encabezados atípicos pueden requerir revisión
   manual; contraste `archivos.csv` y `series.csv` antes de usar una familia.
10. **Cobertura desigual y fechas fuera de rango en familias documentales.** El
    catálogo tiene 1.266 archivos procesables en 32 familias, pero no todas las
    hojas producen series útiles. Además, en el snapshot tidy actual existen
    **709 series** (`1.209` celdas de `primera_fecha`/`ultima_fecha`) fuera de
    `[1950-01-01, 2026-12-31]` (`1900-01-01`..`2096-01-01`): en
    `sector_externo_deuda_externa` (7 series fuera de rango), **3** (`Capital`,
    `Interés`, `Pago total de Deuda Externa Bruta`, `2026-07-01..2028-07-01`)
    corresponden a proyecciones legítimas de deuda, mientras que las otras **4**
    (`COL_3`, `COL_5`, `COL_14`, `COL_15`) y el resto de las series provienen de
    números seriales de Excel o encabezados numéricos mal interpretados
    (concentrados en `sector_monetario_creditos_depositos_osd`,
    `boletin_estadistico`, `memoria_anual` y
    `sector_monetario_balances_consolidados`). Filtre por rango temporal válido
    al consultar esas familias.
