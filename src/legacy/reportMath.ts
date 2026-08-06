import { ReportLine } from './LegacyRenderer';

export function sumLines(lines: ReportLine[]): number {
  return lines.reduce((total, l) => total + l.amount, 0);
}

export function averageLines(lines: ReportLine[]): number {
  return lines.length ? sumLines(lines) / lines.length : 0;
}
