# bcb-data — Banco Central de Bolivia (Bundle ODKN v0.4 / OKF v0.3)

Repositorio de datos estadísticos y familias documentales del **Banco Central de Bolivia (BCB)** empaquetado como un bundle conforme al perfil **Open Data Knowledge Network (ODKN v0.3/v0.4)** sobre **Open Knowledge Format (OKF v0.3)** ([`andres-chirinos/odkn`](https://github.com/andres-chirinos/odkn)).

## Estructura del bundle (`knowledge/`)

| Ruta | Plano / Capa ODKN | Contenido |
| :--- | :--- | :--- |
| [`knowledge/index.md`](knowledge/index.md) | Capa 1 (Raíz OKF v0.3 + `x-odkn`) | Configuración del bundle (`okf_version: "0.3"`, `base_uri`, `tlp_ceiling: TLP:CLEAR`, `prefixes`, `type_map`) e índice de navegación. |
| [`knowledge/datasets/`](knowledge/datasets/index.md) | Capa 1 (`Dataset`) | Narrativa, cobertura temporal, contratos, distribuciones, linaje y relaciones SKOS/DCAT de los datasets del BCB. |
| [`knowledge/resources/`](knowledge/resources/index.md) | Plano 0 + Capa 1 (`Tabular Resource`) | Recursos tabulares principales y contratos Frictionless Table Schema (`*.schema.json`). |
| [`knowledge/classifications/`](knowledge/classifications/index.md) | Plano 0 + Capa 1 (`Classification`) | Lista controlada de denominaciones monetarias observadas en el BCB (`CSV` + Table Schema). |
| [`knowledge/variables/`](knowledge/variables/index.md) | Capa 1 (`Variable`) | Variables Contract-First DRY enlazadas a `/datapackage.json#...` e índice generado por `odkn schema-index`. |
| [`knowledge/sectors/`](knowledge/sectors/index.md) | Capa 1 (`BCB Statistical Sector`) | Los 10 sectores del panel de Estadísticas Semanales con distribución CSV por sector. |
| [`knowledge/api/`](knowledge/api/index.md) | Plano 0 + Capa 1 (`API Endpoint`) | Documentación y contrato OpenAPI 3.1.0 ([`bcb_estadisticas_api.openapi.yaml`](knowledge/api/bcb_estadisticas_api.openapi.yaml)) del API JSON del BCB. |
| [`knowledge/pipeline/`](knowledge/pipeline/index.md) | Capa 1 (`Software Pipeline`) | Scripts reproducibles por etapa (`01_api` … `06_linaje`) y su linaje declarativo. |
| [`knowledge/queries/`](knowledge/queries/index.md) | Capa 1 (`Playbook`) | Recetas SQL (DuckDB) y pandas sobre los CSV del bundle. |
| [`knowledge/references/`](knowledge/references/index.md) | Capa 1 (`Reference`) | Glosario monetario, fuentes/procedencia y limitaciones analíticas. |
| [`knowledge/datapackage.json`](knowledge/datapackage.json) | Plano 0 (`datapackage/2.0`) | Manifiesto Frictionless con los 47 recursos tabulares y el linaje RAW → limpio (`datamesh-sdk`). |
| [`knowledge/.odkn/access/`](knowledge/.odkn/access/) | Capa 2 (Acceso) | Descriptores de acceso (`tabular-descriptor`, `api-stream`) con límites de bytes y conectores. |
| [`knowledge/.odkn/policy/`](knowledge/.odkn/policy/) | Capa 3 (Gobernanza) | Hints declarativos no autoritativos (`authoritative: false`, `access_tier_hint: L0`, guardrails LLM/TLP). |
| [`knowledge/.gitattributes`](knowledge/.gitattributes) | Higiene ODKN v0.3 §4 | Fija finales de línea LF en `*.md`, `*.yaml`, `*.yml` y `*.json` preservando hashes SHA-256. |
| [`knowledge/log.md`](knowledge/log.md) | OKF §9 | Historial cronológico de actualizaciones (fecha más reciente primero, sin frontmatter). |

## Validación del bundle

Con las herramientas de [`andres-chirinos/odkn`](https://github.com/andres-chirinos/odkn):

```bash
# 1. Validación estricta OKF v0.3
python3 /ruta/a/odkn/skills/okf-generate/scripts/validate.py --strict knowledge

# 2. Validación estricta ODKN v0.3/v0.4 (esquemas, SHA-256, TLP, capas 2/3 y bindings Variable)
odkn validate knowledge --strict --check-crosswalk --json

# 3. Verificación del índice Contract-First de variables
odkn schema-index knowledge --check

# 4. Verificación offline fail-closed (modo discovery)
odkn verify knowledge --all --min-trust discovery
```

## Licencia y procedencia

Los datos originales pertenecen al **Banco Central de Bolivia (BCB)**. El bundle declara `NOASSERTION` y documenta su procedencia en [`knowledge/references/fuentes.md`](knowledge/references/fuentes.md) y en el linaje de [`knowledge/datapackage.json`](knowledge/datapackage.json).
