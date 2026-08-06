import { ReportLine } from '../LegacyRenderer';
import { ReportStrategy } from './reportStrategy';
import { sumLines, averageLines } from '../reportMath';

export class MonthlyReportFormatter implements ReportStrategy {
  render(lines: ReportLine[]): string {
    const total = sumLines(lines);
    const avg = averageLines(lines);
    return (
      `=== RAPPORT MENSUEL ===\n` +
      lines.map((l) => `${l.label}: ${l.amount.toFixed(2)} €`).join('\n') +
      `\nTOTAL: ${total.toFixed(2)} € (moyenne: ${avg.toFixed(2)} €)`
    );
  }
}
