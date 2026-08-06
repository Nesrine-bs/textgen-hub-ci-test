import { ReportLine } from '../LegacyRenderer';
import { ReportStrategy } from './reportStrategy';
import { sumLines } from '../reportMath';

export class DailyReportFormatter implements ReportStrategy {
  render(lines: ReportLine[]): string {
    const total = sumLines(lines);
    return (
      `=== RAPPORT JOURNALIER ===\n` +
      lines.map((l) => `${l.label}: ${l.amount.toFixed(2)} €`).join('\n') +
      `\nTOTAL: ${total.toFixed(2)} €`
    );
  }
}
