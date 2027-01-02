---
type: Software Pipeline
title: bcb_scraper.py — pipeline de extracción
description: Script Python que descarga todo el catálogo del BCB y genera CSV tabulares.
resource: /pipeline/scripts/01_api/bcb_scraper.py
tags:
- python
- scraping
- etl
- reproducibilidad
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
executor:
  resource: /pipeline/scripts/01_api/bcb_scraper.py
attester:
  resource: /pipeline/scripts/01_api/bcb_scraper.py
x-odkn:
  lineage:
  - relation: prov:used
    path: /api/bcb_estadisticas_api.md
    engine: python
    job: bcb_scraper.py
    repository: https://github.com/andres-chirinos/bcb-data
  relations:
  - predicate: skos:related
    path: /datasets/estadisticas_semanales_bcb.md
---

# bcb_scraper.py — pipeline de extracción

## Description & Domain Context

Script autocontenido (más `requests` y `beautifulsoup4`) que:

1. abre una `requests.Session` contra `index.php`,
2. extrae el token `bcb-api-token` del HTML con `BeautifulSoup`,
3. solicita `metadata` y construye el plan completo,
4. descarga cada serie y cada KPI,
5. escribe respuestas crudas y CSV normalizados.

* Script: [scripts/01_api/bcb_scraper.py](scripts/01_api/bcb_scraper.py)
* Dependencias: [scripts/01_api/requirements.txt](scripts/01_api/requirements.txt)
* SHA-256: `sha256:0f28dc0485b5418e3f25e8f79de3dce3ac5b3b931b9fc036e9bebc35e297c822`

## Operational Interaction & Example Queries

```bash
python3 -m venv .venv
.venv/bin/pip install -r requirements.txt

# 1. Descarga completa en knowledge/data/api (staging atómico + fail-on-error)
python3 knowledge/pipeline/scripts/01_api/bcb_scraper.py --delay 0.4 --retries 4

# 2. Sincronización idempotente hacia el bundle ODKN (CSVs, datapackage.json, conceptos .md)
python3 knowledge/pipeline/scripts/01_api/sync_api_to_bundle.py

# Ver el plan sin descargar
python3 knowledge/pipeline/scripts/01_api/bcb_scraper.py --dry-run

# Un solo sector y reanudar lo ya descargado
python3 knowledge/pipeline/scripts/01_api/bcb_scraper.py --sector "Sector Externo" --resume
```

| Opción (`bcb_scraper.py`) | Efecto |
| :--- | :--- |
| `--outdir` | Directorio de salida (por defecto `knowledge/data/api`). |
| `--dry-run` | Imprime el plan y termina. |
| `--resume` | Reutiliza respuestas crudas existentes en `raw/`. |
| `--sector` | Limita a uno o más sectores (repetible). |
| `--desde` / `--hasta` | Sobrescribe el rango `d/m/aaaa`. |
| `--delay` | Pausa entre peticiones (por defecto 0.35 s). |
| `--timeout` / `--retries` | Timeout HTTP y reintentos (backoff extendido en HTTP 429). |
| `--token` | Token explícito; si se omite usa `BCB_API_TOKEN` o `index.php`. |
| `--fail-on-error` | Aborta con código distinto de cero sin sobrescribir los CSV previos si hay errores (activo por defecto). |
| `--allow-partial` | Permite publicar CSV parciales pese a errores (desactiva `--fail-on-error`). |
| `--max-waf-fallback` | Máximo de series recuperables vía respaldo WAF antes de abortar como error (por defecto `10`). |
| `--quiet` | Reduce la salida por consola. |

### Sincronización al bundle (`sync_api_to_bundle.py`)

* Script: [scripts/01_api/sync_api_to_bundle.py](scripts/01_api/sync_api_to_bundle.py)
* Opciones: `--api-dir` (por defecto `knowledge/data/api`) y `--bundle` (por defecto `knowledge/`).
* Función: copia `series_long.csv`, `series_wide.csv`, `kpis_long.csv` y `csv/*.csv` hacia `knowledge/data/` y `knowledge/data/sectores/` en UTF-8 sin BOM + LF (podando CSV de sectores obsoletos), actualiza `bytes`, `hash`, `rows`, `columns`, `temporal.end` y hashes de scripts en `datapackage.json`, y refresca de forma idempotente `knowledge/index.md`, `datasets/estadisticas_semanales_bcb.md`, `references/fuentes.md`, `resources/*.md`, `sectors/*.md`, `sectors/index.md`, `sources[].last_modified` y los SHA-256 de `pipeline/*.md` sin mutar `verified[]`.

## Salidas

| Ruta | Contenido |
| :--- | :--- |
| `series_long.csv` | Formato largo canónico (UTF-8 sin BOM, LF). |
| `series_wide.csv` | Matriz fecha × serie. |
| `kpis_long.csv` | Indicadores de coyuntura. |
| `csv/<sector>.csv` | Matriz ancha por sector (los sectores retirados se podan en corridas completas). |
| `raw/{metadata,series,kpis}/*.json` | Caché local efímera (excluida de Git por `.gitignore`). |
| `manifest.json` | Conteos, avisos WAF, errores, cantidad de crudos locales y tamaños exactos de los archivos publicados. |

## Methodology, Scope & Biases

* **Una variable por petición:** obligatorio por las restricciones del API.
* **Publicación atómica y guardia contra truncamiento:** los CSV se escriben
  en un directorio temporal y solo se promueven si la extracción concluye sin
  errores (`--fail-on-error` activo por defecto), evitando sobrescribir datos
  válidos con corridas truncadas.
* **Respaldo oficial ante WAF (HTTP 403):** si el WAF del BCB bloquea una serie
  cuyo nombre coincide con el patrón `(\d+=\d+)` (p. ej. `(2016=100)`),
  `bcb_scraper.py` recupera los puntos oficiales combinando
  `datos-banco-central-anual.js` y `action=resumen` (respetando `--desde`/
  `--hasta` y acotado a `--max-waf-fallback`) y registra el aviso en
  `manifest.json["warnings"]`; bloqueos 403 fuera de ese patrón o sobre el tope
  se tratan como errores.
* **Idempotencia:** los nombres de archivo crudos derivan de un hash del
  payload (`--resume` los reutiliza) y `sync_api_to_bundle.py` produce cero
  cambios en ejecuciones consecutivas sin datos nuevos.
* **Tolerancia a fallos:** backoff exponencial para HTTP 429/5xx y renovación
  automática de token ante `invalid_token`.
* **Fotografía semanal completa:** cada ejecución semanal en
  `.github/workflows/update-bcb-weekly.yml` sobrescribe la fotografía completa
  para reflejar revisiones históricas del BCB.
