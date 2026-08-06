import { ReportLine } from '../LegacyRenderer';
import { ReportStrategy } from './reportStrategy';

export class WeeklyReportFormatter implements ReportStrategy {
  render(lines: ReportLine[]): string {
    let total = 0;
    for (const l of lines) total += l.amount;
    return (
      `=== RAPPORT HEBDOMADAIRE ===\n` +
      lines.map((l) => `${l.label}: ${l.amount.toFixed(2)} €`).join('\n') +
      `\nTOTAL SEMAINE: ${total.toFixed(2)} €`
    );
  }
}
