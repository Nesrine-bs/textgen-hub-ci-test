import { ReportLine } from '../LegacyRenderer';
import { ReportStrategy } from './reportStrategy';
import { sumLines } from '../reportMath';
import { formatLines } from '../reportFormatting';

export class WeeklyReportFormatter implements ReportStrategy {
  render(lines: ReportLine[]): string {
    const total = sumLines(lines);
    return `=== RAPPORT HEBDOMADAIRE ===\n${formatLines(lines)}\nTOTAL SEMAINE: ${total.toFixed(2)} €`;
  }
}
