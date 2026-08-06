import { ReportLine } from '../LegacyRenderer';
import { ReportStrategy } from './reportStrategy';

export class MonthlyReportFormatter implements ReportStrategy {
  render(lines: ReportLine[]): string {
    let total = 0;
    for (const l of lines) total += l.amount;
    const avg = lines.length ? total / lines.length : 0;
    return (
      `=== RAPPORT MENSUEL ===\n` +
      lines.map((l) => `${l.label}: ${l.amount.toFixed(2)} €`).join('\n') +
      `\nTOTAL: ${total.toFixed(2)} € (moyenne: ${avg.toFixed(2)} €)`
    );
  }
}
