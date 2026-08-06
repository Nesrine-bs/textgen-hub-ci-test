import { ReportType } from '../LegacyRenderer';
import { ReportStrategy } from './reportStrategy';
import { DailyReportFormatter } from './dailyReportFormatter';
import { WeeklyReportFormatter } from './weeklyReportFormatter';
import { MonthlyReportFormatter } from './monthlyReportFormatter';
import { AnnualReportFormatter } from './annualReportFormatter';

export const reportStrategies: Record<ReportType, ReportStrategy> = {
  daily: new DailyReportFormatter(),
  weekly: new WeeklyReportFormatter(),
  monthly: new MonthlyReportFormatter(),
  annual: new AnnualReportFormatter(),
};
