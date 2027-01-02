---
okf_version: "0.3"
title: "Estadísticas Semanales del Banco Central de Bolivia"
description: "Series monetarias, financieras, externas, de precios y de encaje publicadas por el BCB, normalizadas a CSV tabular, más el catálogo de familias documentales y la documentación del API y de los pipelines."
license: "NOASSERTION"
x-odkn:
  did: "did:web:datos.bo:bcb-data"
  base_uri: "https://datos.bo/bundles/bcb-data/"
  tlp_ceiling: "TLP:CLEAR"
  trust_policy: "gradual"
  prefixes:
    bcb: "https://www.bcb.gob.bo/"
    bcbdata: "https://datos.bo/bundles/bcb-data/"
    datosbo: "https://datos.bo/bundles/"
    ine: "https://datos.bo/bundles/ine-data/"
    comex: "https://datos.bo/bundles/bo-comex/"
    dct: "http://purl.org/dc/terms/"
    dcat: "http://www.w3.org/ns/dcat#"
    skos: "http://www.w3.org/2004/02/skos/core#"
    prov: "http://www.w3.org/ns/prov#"
    wd: "https://www.wikidata.org/wiki/"
    eurovoc: "http://eurovoc.europa.eu/"
  type_map:
    "Tabular Resource": data
    "BCB Statistical Sector": data
    "Software Pipeline": computation
    Classification: data
    Crosswalk: data
    Variable: generic
    Rule: generic
---

# Estadísticas Semanales del Banco Central de Bolivia

Este bundle documenta la extracción completa del panel **Estadísticas
Semanales** del Banco Central de Bolivia (BCB). Reúne 164 series
(92 variables en 10 sectores) para
458 cortes temporales entre el **31/12/1987** y el **24/12/2026**,
más 460 filas de indicadores (KPI) diarios, semanales y mensuales.

## Contenido

* [Dataset: Estadísticas Semanales del BCB](datasets/estadisticas_semanales_bcb.md) - Alcance, metodología, cobertura y sesgos.
* [Familias de documentos tabulares](datasets/familias_documentos_bcb.md) - Catálogo de 1.345 archivos, exclusiones y cobertura por familia.
* [Recursos tabulares](resources/index.md) - Esquemas Table Schema y metadatos de `series_long.csv`, `series_wide.csv`, `kpis_long.csv` y `familias_catalogo.csv`.
* [Clasificaciones](classifications/index.md) - Listas controladas tabulares (denominaciones monetarias del BCB).
* [Variables](variables/index.md) - Definiciones semánticas Contract-First DRY e índice de columnas generado desde los contratos.
* [Reglas Analíticas](rules/index.md) - Reglas metodológicas sobre denominaciones, unidades, rupturas estructurales y extracción documental.
* [Sectores](sectors/index.md) - Variables y denominaciones de cada uno de los 10 sectores.
* [API del BCB](api/bcb_estadisticas_api.md) - Endpoint, contrato OpenAPI 3.1.0, token, acciones `metadata`/`series`/`kpis` y límites.
* [Pipeline de extracción](pipeline/bcb_scraper.md) - Script reproducible, opciones CLI y manejo de errores.
* [Clasificación documental](pipeline/bcb_families.md) - Familias, exclusiones y catálogo de entrada.
* [Normalización tidy](pipeline/bcb_tidy_families.md) - Extracción con `unpivotr` y esquema de salida.
* [Referencias](references/index.md) - Glosario monetario, fuentes y limitaciones.
* [Consultas de ejemplo](queries/consultas_ejemplo.md) - SQL con DuckDB y pandas.
* [Historial de cambios](log.md) - Trazabilidad de la generación.

## Cifras clave

| Indicador | Valor |
| :--- | ---: |
| Sectores | 10 |
| Variables | 92 |
| Series (variable × moneda) | 164 |
| Cortes temporales (anual/mensual/reciente) | 458 |
| Filas en `series_long.csv` | 54.660 |
| Filas en `kpis_long.csv` | 460 |
| Rango temporal | 31/12/1987 → 24/12/2026 |
| Última actualización BCB | 24/12/2026 |

## Inicio rápido

```python
import pandas as pd

df = pd.read_csv("data/series_long.csv", parse_dates=["fecha_iso"])
ultimo = (
    df[df["sector"] == "Banca Central"]
    .sort_values("fecha_iso")
    .groupby(["variable", "moneda"], as_index=False)
    .tail(1)
)
print(ultimo[["variable", "moneda", "fecha", "valor"]])
```

```sql
-- DuckDB: valor más reciente de cada serie de Banca Central
SELECT variable, moneda, fecha, valor
FROM read_csv_auto('data/series_long.csv')
WHERE sector = 'Banca Central'
QUALIFY row_number() OVER (
    PARTITION BY variable, moneda ORDER BY fecha_iso DESC
) = 1;
```

## Procedencia y licencia

Los datos son publicados por el BCB en su panel público. Este bundle los
redistribuye con fines de análisis y reproducibilidad; la licencia figura como
`NOASSERTION` porque los términos de reutilización deben confirmarse con el BCB.
Consulte [Fuentes](references/fuentes.md) para más detalle.
