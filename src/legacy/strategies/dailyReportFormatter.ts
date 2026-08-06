import { ReportLine } from '../LegacyRenderer';
import { ReportStrategy } from './reportStrategy';
import { sumLines } from '../reportMath';
import { formatLines } from '../reportFormatting';

export class DailyReportFormatter implements ReportStrategy {
  render(lines: ReportLine[]): string {
    const total = sumLines(lines);
    return `=== RAPPORT JOURNALIER ===\n${formatLines(lines)}\nTOTAL: ${total.toFixed(2)} €`;
  }
}
