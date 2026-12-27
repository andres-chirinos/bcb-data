# bcb-data — Banco Central de Bolivia (Paquete ODKN v0.4 + Explorador Editorial)

Repositorio abierto de series estadísticas y familias documentales del **Banco Central de Bolivia (BCB)** empaquetado como un bundle conforme al perfil **Open Data Knowledge Network (ODKN v0.3/v0.4)** sobre **Open Knowledge Format (OKF v0.3)** ([`andres-chirinos/odkn`](https://github.com/andres-chirinos/odkn)), acompañado por un explorador web editorial offline-first en Astro 5 + Observable JS.

## Estructura del bundle (`knowledge/`)

| Ruta | Plano / Capa ODKN | Contenido |
| :--- | :--- | :--- |
| [`knowledge/index.md`](knowledge/index.md) | Capa 1 (Raíz OKF v0.3 + `x-odkn`) | Configuración federada (`okf_version: "0.3"`, `did: "did:web:datos.bo:bcb-data"`, `base_uri: "https://datos.bo/bundles/bcb-data/"`, `tlp_ceiling: TLP:CLEAR`, `prefixes`, `type_map`). |
| [`knowledge/datasets/`](knowledge/datasets/index.md) | Capa 1 (`Dataset`) | Narrativa, cobertura temporal, contratos, distribuciones (UTF-8 sin BOM + LF), linaje y relaciones SKOS/DCAT hacia `ine-data`, `bo-comex` y Wikidata. |
| [`knowledge/resources/`](knowledge/resources/index.md) | Plano 0 + Capa 1 (`Tabular Resource`) | Recursos tabulares principales y contratos Frictionless Table Schema (`*.schema.json`). |
| [`knowledge/classifications/`](knowledge/classifications/index.md) | Plano 0 + Capa 1 (`Classification`) | Lista controlada de denominaciones monetarias observadas en el BCB (`CSV` + Table Schema). |
| [`knowledge/variables/`](knowledge/variables/index.md) | Capa 1 (`Variable`) | Variables Contract-First DRY enlazadas a `/datapackage.json#...` e índice generado por `odkn schema-index`. |
| [`knowledge/rules/`](knowledge/rules/index.md) | Capa 1 (`Rule`) | Reglas analíticas sobre denominaciones no sumables, unidades ausentes/rupturas estructurales y heurística de familias documentales. |
| [`knowledge/sectors/`](knowledge/sectors/index.md) | Capa 1 (`BCB Statistical Sector`) | Los 10 sectores del panel de Estadísticas Semanales con distribución CSV por sector. |
| [`knowledge/api/`](knowledge/api/index.md) | Plano 0 + Capa 1 (`API Endpoint`) | Documentación y contrato OpenAPI 3.1.0 ([`bcb_estadisticas_api.openapi.yaml`](knowledge/api/bcb_estadisticas_api.openapi.yaml)) del API JSON del BCB. |
| [`knowledge/pipeline/`](knowledge/pipeline/index.md) | Capa 1 (`Software Pipeline`) | Scripts reproducibles por etapa (`01_api` … `06_linaje`) con salida CSV UTF-8 sin BOM y LF. |
| [`knowledge/queries/`](knowledge/queries/index.md) | Capa 1 (`Playbook`) | Recetas SQL (DuckDB) y pandas sobre los CSV del bundle. |
| [`knowledge/references/`](knowledge/references/index.md) | Capa 1 (`Reference`) | Glosario monetario, fuentes/procedencia y limitaciones analíticas. |
| [`knowledge/datapackage.json`](knowledge/datapackage.json) | Plano 0 (`datapackage/2.0`) | Manifiesto Frictionless con los 47 recursos (43 CSV, 3 Parquet y 1 resumen JSON) y linaje RAW → limpio (`datamesh-sdk`). |
| [`knowledge/.odkn/`](knowledge/.odkn/) | Capa 2, Capa 3 y Deriva | Descriptores `.odkn/access/` (`0.4`), hints no autoritativos `.odkn/policy/` (`0.3`) y perfiles `.odkn/drift/` generados por `odkn profile`. |
| [`knowledge/.gitattributes`](knowledge/.gitattributes) | Higiene ODKN v0.3 §4 | Fija finales de línea LF (`* text=auto eol=lf`) preservando hashes SHA-256 entre sistemas operativos. |
| [`knowledge/log.md`](knowledge/log.md) | OKF §9 | Historial cronológico de actualizaciones (fecha más reciente primero, sin frontmatter). |

## Validación del bundle ODKN

```bash
# 1. Validación estricta OKF v0.3
python3 /ruta/a/odkn/skills/okf-generate/scripts/validate.py --strict knowledge

# 2. Validación estricta ODKN v0.3/v0.4 (esquemas, SHA-256, TLP, capas 2/3, drift y bindings Variable)
odkn validate --check-crosswalk --strict --json knowledge

# 3. Verificación del índice Contract-First de variables
odkn schema-index --check knowledge

# 4. Perfilado local de distribuciones (.odkn/drift/)
odkn profile knowledge --json

# 5. Verificación offline fail-closed y servidor MCP local
odkn verify knowledge --all --min-trust discovery
odkn mcp serve --bundle knowledge --min-trust discovery
```

## Registro en `datos-bo/bundles.yaml`

Entrada lista para registrar o actualizar el bundle en [`andres-chirinos/datos-bo`](https://github.com/andres-chirinos/datos-bo) (fijar `sha` al último commit deseado de `main`):

```yaml
  - id: bcb-data
    title: Datos del Banco Central de Bolivia (BCB)
    repo: https://github.com/andres-chirinos/bcb-data.git
    sha: "<commit-sha-de-main>"
    subpath: knowledge
    status: active
    max_size_mb: 300
    attributions:
      - name: Banco Central de Bolivia (BCB)
        role: publisher
        uri: https://www.bcb.gob.bo/
      - name: Andres Chirinos
        role: curator
        uri: https://github.com/andres-chirinos/bcb-data
    notes: Series históricas (1987–2026, 10 sectores, 92 variables, 164 series, 458 cortes temporales al 18/12/2026), 460 KPIs y 32 familias documentales (1,56M filas, 26.639 series) del BCB en formato ODKN v0.4 / OKF v0.3 (CSV UTF-8 sin BOM + LF, reglas analíticas y perfiles .odkn/drift/).
```

## Explorador web editorial (`dashboard/`)

El directorio [`dashboard/`](dashboard/) implementa un explorador web estático y minimalista (**Astro 5 + Observable Plot**, 100 % offline-first) organizado en cinco secciones (`Resumen`, `Sectores`, `Indicadores`, `Familias` y `Datos`). Lee `knowledge/data/` en modo estrictamente solo lectura mediante `dashboard/scripts/sync-data.mjs` sin modificar el paquete ODKN.

```bash
cd dashboard
npm install
npm run dev       # vista previa local en http://localhost:4321
npm run build     # genera dashboard/dist/
```

Verificación automatizada con Playwright (desktop `1440×900` y móvil `390×844`):

```bash
python3 dashboard/tests/test_explorer_minimal.py
```

## Automatización y despliegue (GitHub Actions)

| Workflow | Cadencia / Disparador | Función |
| :--- | :--- | :--- |
| [`.github/workflows/update-bcb-weekly.yml`](.github/workflows/update-bcb-weekly.yml) | Semanal (sábados `06:00 UTC` / `02:00 BOT`) + `workflow_dispatch` | Ejecuta `bcb_scraper.py` (con staging atómico y `--fail-on-error`), sincroniza CSVs UTF-8 sin BOM/LF y conceptos ODKN vía `sync_api_to_bundle.py`, detecta cambios canónicos antes de perfilar `.odkn/drift/`, valida estrictamente (`validate.py --strict`, `odkn validate --strict`, `odkn schema-index --check`, `odkn verify`) y commitea a `main` solo cuando cambian los CSV canónicos. |
| [`.github/workflows/update-bcb-documents-monthly.yml`](.github/workflows/update-bcb-documents-monthly.yml) | Mensual (día 5, `07:00 UTC` / `03:00 BOT`) + `workflow_dispatch` | Ejecuta descubrimiento incremental documental (`bcb_drupal_scraper.py --manifest-only-skip`) y reclasificación autocontenida (`bcb_families.py --sync-bundle`), sincroniza digests vía `sync_api_to_bundle.py`, refresca `.odkn/drift/` y valida OKF/ODKN antes de commitear; la extracción `04_tidy` (Excel/ODS vía LibreOffice + `unpivotr`), `05_archivo` y `06_linaje` permanecen como etapas manuales por lote. |
| [`.github/workflows/validate.yml`](.github/workflows/validate.yml) | `push` a `main`, `pull_request`, tras `Update BCB Weekly` y `Update BCB Documents Monthly`, auditoría mensual (día 1, `08:00 UTC` / `04:00 BOT`) + `workflow_dispatch` | Verifica higiene CSV/SHA-256, `validate.py --strict` (OKF v0.3), `odkn validate --check-crosswalk --strict`, `odkn schema-index --check`, `odkn verify`, compilación Astro (`BASE_PATH=/bcb-data/`) y suite Playwright (desktop + móvil). |
| [`.github/workflows/deploy-pages.yml`](.github/workflows/deploy-pages.yml) | `push` a `main`, tras cada corrida exitosa de `Update BCB Weekly` o `Update BCB Documents Monthly` + `workflow_dispatch` | Compila el explorador desde `main` con origen canónico `https://`, copia `knowledge/` junto al sitio estático (`dashboard/dist/knowledge`) y publica en GitHub Pages. |

## Licencia y procedencia

Los datos originales pertenecen al **Banco Central de Bolivia (BCB)**. El bundle declara `NOASSERTION` y documenta su procedencia en [`knowledge/references/fuentes.md`](knowledge/references/fuentes.md) y en el linaje de [`knowledge/datapackage.json`](knowledge/datapackage.json).
