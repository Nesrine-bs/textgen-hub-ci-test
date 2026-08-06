import { ReportLine } from '../LegacyRenderer';
import { ReportStrategy } from './reportStrategy';
import { sumLines } from '../reportMath';

export class AnnualReportFormatter implements ReportStrategy {
  render(lines: ReportLine[]): string {
    const total = sumLines(lines);
    return (
      `=== RAPPORT ANNUEL ===\n` +
      lines.map((l) => `${l.label}: ${l.amount.toFixed(2)} €`).join('\n') +
      `\nTOTAL ANNÉE: ${total.toFixed(2)} €`
    );
  }
}
