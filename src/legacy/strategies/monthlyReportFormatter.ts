import { ReportLine } from '../LegacyRenderer';
import { ReportStrategy } from './reportStrategy';
import { sumLines, averageLines } from '../reportMath';
import { formatLines } from '../reportFormatting';

export class MonthlyReportFormatter implements ReportStrategy {
  render(lines: ReportLine[]): string {
    const total = sumLines(lines);
    const avg = averageLines(lines);
    return `=== RAPPORT MENSUEL ===\n${formatLines(lines)}\nTOTAL: ${total.toFixed(2)} € (moyenne: ${avg.toFixed(2)} €)`;
  }
}
