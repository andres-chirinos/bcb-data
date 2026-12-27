# Pipeline

Automatización reproducible de la descarga, clasificación, normalización, archivo y linaje.

## Conceptos

* [bcb_scraper.py y sync_api_to_bundle.py — extracción y sincronización del API](bcb_scraper.md) - Scripts Python que descargan el panel del BCB con guardia de errores/staging (`bcb_scraper.py`) y sincronizan los CSV, `datapackage.json` y conceptos ODKN (`sync_api_to_bundle.py`).
* [bcb_drupal_scraper.py — descarga de documentos crudos](bcb_drupal_scraper.md) - Rastrea el sitio Drupal del BCB respetando robots.txt, descubre hojas de cálculo y las descarga con un manifiesto SHA-256.
* [bcb_families.py — clasificación documental del BCB](bcb_families.md) - Clasifica el corpus descargado del BCB en familias tabulares, excluye formularios, calendarios y ODS duplicados, y genera el catálogo de entrada para la normalización.
* [bcb_tidy_families.py — normalización de familias BCB](bcb_tidy_families.md) - Extrae y normaliza hojas de cálculo del BCB a un esquema tidy por familia usando unpivotr, con detección de layouts long, wide y category.
* [bcb_archive.py — archivo y respaldo de crudos](bcb_archive.md) - Captura cada documento crudo en Wayback o lo respalda en archive.org y registra el enlace permanente como procedencia.
* [bcb_lineage.py — linaje RAW → limpio con datamesh-sdk](bcb_lineage.md) - Escribe el linaje de cada familia limpia (documentos crudos y scripts) en datapackage.json y lo valida con el grafo de datamesh-sdk.
