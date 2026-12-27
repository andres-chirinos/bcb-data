import fs from 'node:fs';
import path from 'node:path';

export interface ExplorerSummary {
  actualizado: string;
  actualizadoLargo: string;
  desde: string;
  hasta: string;
  totales: {
    sectores: number;
    variables: number;
    series: number;
    periodos: number;
    observacionesPanel: number;
    indicadores: number;
    familias: number;
    archivosProcesables: number;
    observacionesFamilias: number;
    seriesFamilias: number;
  };
}

let cached: ExplorerSummary | null = null;

export function getExplorerSummary(): ExplorerSummary {
  if (cached) return cached;
  const summaryPath = path.resolve(process.cwd(), 'public', 'data', 'summary.json');
  cached = JSON.parse(fs.readFileSync(summaryPath, 'utf-8')) as ExplorerSummary;
  return cached;
}
