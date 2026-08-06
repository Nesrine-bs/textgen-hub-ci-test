import { ReportLine } from '../LegacyRenderer';
import { ReportStrategy } from './reportStrategy';
import { sumLines } from '../reportMath';
import { formatLines } from '../reportFormatting';

export class AnnualReportFormatter implements ReportStrategy {
  render(lines: ReportLine[]): string {
    const total = sumLines(lines);
    return `=== RAPPORT ANNUEL ===\n${formatLines(lines)}\nTOTAL ANNÉE: ${total.toFixed(2)} €`;
  }
}
