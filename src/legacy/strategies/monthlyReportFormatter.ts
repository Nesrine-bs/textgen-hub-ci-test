import { ReportLine } from '../LegacyRenderer';
import { ReportStrategy } from './reportStrategy';
import { sumLines, averageLines } from '../reportMath';
import { formatLines } from '../reportFormatting';
import { REPORT_HEADERS, REPORT_TOTAL_LABELS } from '../reportLabels';

export class MonthlyReportFormatter implements ReportStrategy {
  render(lines: ReportLine[]): string {
    const total = sumLines(lines);
    const avg = averageLines(lines);
    return `${REPORT_HEADERS.monthly}\n${formatLines(lines)}\n${REPORT_TOTAL_LABELS.monthly}: ${total.toFixed(2)} € (moyenne: ${avg.toFixed(2)} €)`;
  }
}
