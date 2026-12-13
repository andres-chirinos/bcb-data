# Variables

Definiciones semánticas Contract-First DRY enlazadas a las columnas de los contratos tabulares del BCB.

## Conceptos

* [Denominación Monetaria (`moneda`)](moneda.md) - Definición semántica Contract-First del campo moneda en series_long.csv enlazada al contrato físico y a la clasificación de denominaciones del BCB.
* [Sector Temático (`sector`)](sector.md) - Definición semántica Contract-First del campo sector en series_long.csv que agrupa las 86 variables del panel del BCB en 10 sectores.
* [Fecha Normalizada ISO (`fecha_iso`)](fecha_iso.md) - Definición semántica Contract-First del campo fecha_iso en series_long.csv como clave temporal ordenable ISO 8601.
* [Valor Observado de la Serie (`valor`)](valor.md) - Definición semántica Contract-First del campo valor en series_long.csv, con advertencia sobre unidades ausentes y rupturas estructurales.

## Schema Index

| Resource | Column | Type | Local Variable | Relation |
| :--- | :--- | :--- | :--- | :--- |
| `ErrorResponse` | `error` | `string` | — | — |
| `ErrorResponse` | `message` | `string` | — | — |
| `ErrorResponse` | `ok` | `boolean` | — | — |
| `KpisRequest` | `action` | `string` | — | — |
| `KpisRequest` | `corte` | `string` | — | — |
| `KpisRequest` | `sector` | `string` | — | — |
| `KpisRequest` | `variacion` | `string` | — | — |
| `KpisResponse` | `fecha` | `string` | — | — |
| `KpisResponse` | `items` | `array` | — | — |
| `KpisResponse` | `ok` | `boolean` | — | — |
| `MetadataRequest` | `action` | `string` | — | — |
| `MetadataResponse` | `actualizado` | `string` | — | — |
| `MetadataResponse` | `conteos` | `object` | — | — |
| `MetadataResponse` | `meses` | `array` | — | — |
| `MetadataResponse` | `ok` | `boolean` | — | — |
| `MetadataResponse` | `series` | `object` | — | — |
| `SeriesRequest` | `action` | `string` | — | — |
| `SeriesRequest` | `desde` | `string` | — | — |
| `SeriesRequest` | `hasta` | `string` | — | — |
| `SeriesRequest` | `moneda` | `string` | — | — |
| `SeriesRequest` | `sector` | `string` | — | — |
| `SeriesRequest` | `variables` | `array` | — | — |
| `SeriesResponse` | `meses` | `array` | — | — |
| `SeriesResponse` | `ok` | `boolean` | — | — |
| `SeriesResponse` | `series` | `object` | — | — |
| `denominaciones_monetarias` | `code` | `string` | — | — |
| `denominaciones_monetarias` | `label` | `string` | — | — |
| `denominaciones_monetarias` | `notes` | `string` | — | — |
| `denominaciones_monetarias` | `parent_code` | `string` | — | — |
| `denominaciones_monetarias` | `valid_from` | `date` | — | — |
| `denominaciones_monetarias` | `valid_to` | `date` | — | — |
| `familias_catalogo` | `archivo` | `string` | — | — |
| `familias_catalogo` | `duplicado` | `string` | — | — |
| `familias_catalogo` | `es_formulario` | `string` | — | — |
| `familias_catalogo` | `extension` | `string` | — | — |
| `familias_catalogo` | `familia` | `string` | — | — |
| `familias_catalogo` | `motivo` | `string` | — | — |
| `familias_catalogo` | `procesar` | `string` | — | — |
| `familias_catalogo` | `publicacion` | `date` | — | — |
| `familias_catalogo` | `relpath` | `string` | — | — |
| `familias_catalogo` | `requiere_conversion` | `string` | — | — |
| `familias_catalogo` | `sha256` | `string` | — | — |
| `familias_catalogo` | `size_bytes` | `integer` | — | — |
| `familias_catalogo` | `status_descarga` | `string` | — | — |
| `kpis_long` | `anterior` | `number` | — | — |
| `kpis_long` | `corte` | `string` | — | — |
| `kpis_long` | `delta` | `number` | — | — |
| `kpis_long` | `fecha` | `string (%d/%m/%Y)` | — | — |
| `kpis_long` | `fecha_iso` | `date` | — | — |
| `kpis_long` | `sector` | `string` | — | — |
| `kpis_long` | `valor` | `number` | — | — |
| `kpis_long` | `variable` | `string` | — | — |
| `kpis_long` | `variacion` | `string` | — | — |
| `series_long` | `fecha` | `string (%d/%m/%Y)` | — | — |
| `series_long` | `fecha_iso` | `date` | [fecha_iso.md](fecha_iso.md) | — |
| `series_long` | `moneda` | `string` | [moneda.md](moneda.md) | `dct:conformsTo` -> `/classifications/denominaciones_monetarias.md` |
| `series_long` | `sector` | `string` | [sector.md](sector.md) | — |
| `series_long` | `valor` | `number` | [valor.md](valor.md) | — |
| `series_long` | `variable` | `string` | — | — |
