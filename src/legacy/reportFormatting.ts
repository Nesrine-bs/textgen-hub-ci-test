import { ReportLine } from './LegacyRenderer';

export function formatLines(lines: ReportLine[]): string {
  return lines.map((l) => `${l.label}: ${l.amount.toFixed(2)} €`).join('\n');
}
