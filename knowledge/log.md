# Historial de Actualizaciones

## 2027-01-02
* **Actualización semanal automatizada (API BCB, corte 24/12/2026)**: refresco de 164 series (458 períodos) y 460 KPIs, hashes SHA-256 sincronizados y perfiles `.odkn/drift/` regenerados.

## 2026-12-27
* **Actualización mensual documental (etapas 02–03)**: catálogo sincronizado (1.381 archivos, 1.302 procesables en 32 familias), hashes SHA-256 y `.odkn/drift/` actualizados (la extracción `04_tidy` con LibreOffice + `unpivotr` se ejecuta manualmente por lote).
* **Auditoría integral de flujos, temporalidad y contexto (`18/12/2026`)**: se refrescó el panel del API BCB al corte **18/12/2026** (`164` series, `92` variables, `458` cortes temporales, `54.660` filas y `460` KPIs), se endureció `bcb_scraper.py` (staging atómico, `--fail-on-error` activo por defecto, poda de sectores obsoletos, `manifest.json` sin rutas `raw/` efímeras y respaldo oficial ante bloqueo WAF HTTP 403 en índices `2016=100`), se amplió `sync_api_to_bundle.py` para sincronizar idempotentemente todos los conceptos, tablas de sectores y hashes de scripts, y se endurecieron las etapas `02_documentos`–`06_linaje` (`bcb_families.py` autocontenido en stdlib, `hojas_ok` recalculado en las 32 familias). Se corrigieron la periodicidad (`P1W` / grano mixto), los enlaces `bo-comex` (`exportaciones`/`importaciones`), los esquemas `fecha`/`fecha_iso`, las consultas DuckDB, el glosario, la transición cambiaria de mayo/junio 2026 y la documentación de las 709 series documentales con fechas fuera de rango; se eliminó `data/familias/datos.log` y se regeneraron `.odkn/drift/`.
* **Explorador dinámico y automatización CI/CD endurecida**: se eliminaron fechas y conteos fijos en `dashboard/` derivándolos en tiempo de compilación desde `knowledge/data/api/manifest.json` y los CSV canónicos (verificado con Playwright), y se endurecieron los 4 workflows de GitHub Actions (`update-bcb-weekly.yml` con staging atómico y detección no-op previa a `odkn profile`, nuevo `update-bcb-documents-monthly.yml`, `validate.yml` con OKF/ODKN estrictos + auditoría mensual y `deploy-pages.yml` con origen `https://`).
* **Remediación `ODKN-E014` (UTF-8 sin BOM + LF)**: se eliminó el BOM UTF-8 (`U+FEFF`) de los 26 CSV del API y se normalizaron los 61 CSV con CRLF a LF con paridad verificada celda por celda; se actualizaron `bcb_scraper.py`, `bcb_families.py`, `bcb_archive.py`, `.gitattributes` y todos los hashes SHA-256 y tamaños en `datapackage.json`, `manifest.json` y los conceptos `.md`.
* **Federación `datos.bo` y reglas analíticas**: se fijó `did: "did:web:datos.bo:bcb-data"` y `base_uri: "https://datos.bo/bundles/bcb-data/"` en [index.md](index.md), se añadieron prefijos y enlaces `skos:relatedMatch` hacia `ine-data` y `bo-comex`, y se incorporaron 3 reglas en [rules/index.md](rules/index.md) (`no_sumar_denominaciones`, `cobertura_y_unidades_bcb`, `extraccion_documental_familias`, `status: draft`).
* **Perfiles de deriva offline**: se generaron 17 perfiles `.odkn/drift/` y `_run.json` mediante `odkn profile` (`0` errores, `0` advertencias).
* **Explorador editorial web**: se añadió `dashboard/` (Astro 5 + Observable JS, estética editorial offline-first con 5 secciones: `Resumen`, `Sectores`, `Indicadores`, `Familias`, `Datos`) y despliegue automático en `.github/workflows/deploy-pages.yml`.

## 2026-12-13
* **Migración a OKF v0.3 y perfil ODKN v0.3/v0.4**: se actualizó [index.md](index.md) a `okf_version: "0.3"` con configuración `x-odkn` (`base_uri`, `tlp_ceiling: TLP:CLEAR`, `trust_policy: gradual`, `prefixes` y `type_map`) y se añadió `.gitattributes` para finales de línea LF.
* **Normalización de conceptos existentes**: se migraron los 27 conceptos existentes corrigiendo actores `sources[].author` (`org:bcb-bolivia`, `team:bcb-data`, `org:internet-archive`, `org:datosbolivia`), rutas con `/` inicial (OKF §6.2), etiqueta `TLP:CLEAR`, bloques `x-odkn` (`labels`, `coverage`, `metadata`, `contracts`, `distributions`, `lineage`, `relations`) y preservación íntegra de `generated`/`verified`.
* **Contratos de Plano 0**: se añadieron contratos independientes Frictionless Table Schema (`resources/series_long.schema.json`, `resources/kpis_long.schema.json`, `resources/familias_catalogo.schema.json`) y OpenAPI 3.1.0 (`api/bcb_estadisticas_api.openapi.yaml`).
* **Clasificación y Variables Contract-First DRY**: se añadieron [classifications/denominaciones_monetarias.md](classifications/denominaciones_monetarias.md) (CSV + Table Schema) y 4 variables (`moneda`, `sector`, `fecha_iso`, `valor`) en `variables/` con índice generado por `odkn schema-index` (`status: draft`, pendientes de verificación humana).
* **Sidecars de Capa 2 y Capa 3**: se incorporaron descriptores `.odkn/access/` (`tabular-descriptor`, `api-stream`) y hints declarativos no autoritativos `.odkn/policy/` (`authoritative: false`, `access_tier_hint: L0`).

## 2026-11-18
* **Respaldo completo**: los 1.345 crudos quedaron con enlace permanente; 1.232 capturas en Wayback y 113 archivos en el ítem público `bcb-documentos-respaldo-20261118` de archive.org, verificados por SHA-256.
* **Respaldo en IA**: los 113 respaldos están en el [ítem público de archive.org](https://archive.org/details/bcb-documentos-respaldo-20261118) y se registraron en [archivo.csv](data/documentos/archivo.csv).
* **Linaje final**: [bcb_lineage.py](pipeline/bcb_lineage.md) regeneró 32 recursos y 1.144 fuentes, todas con respaldo permanente.

## 2026-11-16
* **Creación**: Se generó el bundle OKF v0.2 `bcb_estadisticas_semanales` con 10 sectores, 86 variables y 144 series.
* **Descarga**: Se extrajeron 469 períodos (31/12/1987 → 6/11/2026) mediante `action=series` y 430 filas de KPI mediante `action=kpis`.
* **Normalización**: Se publicaron [series_long.csv](data/series_long.csv), [series_wide.csv](data/series_wide.csv) y [kpis_long.csv](data/kpis_long.csv).
* **Limpieza**: Se eliminaron los archivos HAR utilizados durante el descubrimiento inicial del API.
* **Autenticación**: El token `X-BCB-Token` ahora se obtiene con `requests` y `beautifulsoup4` desde `index.php`.
* **Documentación**: Se añadieron el [dataset](datasets/estadisticas_semanales_bcb.md), el [API](api/bcb_estadisticas_api.md), el [pipeline](pipeline/bcb_scraper.md), los [sectores](sectors/index.md) y las [referencias](references/index.md).
* **Catálogo documental**: Se clasificaron 1.345 archivos en 32 familias; 1.266 quedaron procesables, con 7 formularios y 71 ODS duplicados excluidos. Se publicó [familias_catalogo.csv](data/familias_catalogo.csv) y su [dataset](datasets/familias_documentos_bcb.md).
* **Normalización por familias**: Se añadieron [bcb_families.py](pipeline/bcb_families.md) y [bcb_tidy_families.py](pipeline/bcb_tidy_families.md), con detección de layouts `long`, `wide` y `category`, caché de conversión y salidas tidy por familia.
* **Flujo reorganizado**: scripts por etapa en `pipeline/scripts/01_api … 06_linaje`; datos en `data/` (`api`, `documentos`, `familias`). Se documentó [bcb_drupal_scraper.py](pipeline/bcb_drupal_scraper.md) y se añadió su `requirements.txt`.
* **Extracción completa**: las 32 familias produjeron 1.564.523 filas y 26.639 series, sin errores.
* **Procedencia**: [bcb_archive.py](pipeline/bcb_archive.md) archiva los crudos en la Wayback Machine y [bcb_lineage.py](pipeline/bcb_lineage.md) registra en `datapackage.json` el linaje RAW → limpio (32 recursos, 1.144 fuentes, 80 con captura), validado con datamesh-sdk.
