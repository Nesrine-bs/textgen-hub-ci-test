import { ReportLine } from '../LegacyRenderer';
import { ReportStrategy } from './reportStrategy';
import { sumLines } from '../reportMath';
import { formatLines } from '../reportFormatting';
import { REPORT_HEADERS, REPORT_TOTAL_LABELS } from '../reportLabels';

export class AnnualReportFormatter implements ReportStrategy {
  render(lines: ReportLine[]): string {
    const total = sumLines(lines);
    return `${REPORT_HEADERS.annual}\n${formatLines(lines)}\n${REPORT_TOTAL_LABELS.annual}: ${total.toFixed(2)} €`;
  }
}
