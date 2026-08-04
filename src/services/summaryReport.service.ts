/**
 * Génération d'un rapport de synthèse réutilisable, en texte brut.
 * Fonction pure : aucun effet de bord (pas de log, pas d'accès DB/HTTP/fichier).
 */

export interface SummaryReportLine {
  label: string;
  amount: number;
}

export interface SummaryReport {
  total: number;
  text: string;
}

const DEFAULT_TITLE = 'RAPPORT DE SYNTHÈSE';

export function generateSummaryReport(
  lines: SummaryReportLine[],
  title: string = DEFAULT_TITLE
): SummaryReport {
  const total = lines.reduce((sum, line) => sum + line.amount, 0);

  const header = `=== ${title} ===`;
  const body = lines.map((line) => `${line.label}: ${line.amount.toFixed(2)} €`);
  const footer = `TOTAL: ${total.toFixed(2)} €`;

  const text = [header, ...body, footer].join('\n');

  return { total, text };
}
