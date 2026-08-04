import { generateSummaryReport, SummaryReportLine } from '../src/services/summaryReport.service';

describe('generateSummaryReport', () => {
  it('retourne le total et le texte pour plusieurs lignes', () => {
    const lines: SummaryReportLine[] = [
      { label: 'Rapport A', amount: 10.5 },
      { label: 'Rapport B', amount: 20 },
    ];

    const result = generateSummaryReport(lines);

    expect(result.total).toBe(30.5);
    expect(result.text).toContain('Rapport A: 10.50 €');
    expect(result.text).toContain('Rapport B: 20.00 €');
    expect(result.text.endsWith('TOTAL: 30.50 €')).toBe(true);
  });

  it("reprend le titre fourni dans l'en-tête", () => {
    const lines: SummaryReportLine[] = [{ label: 'Ligne', amount: 5 }];

    const result = generateSummaryReport(lines, 'RAPPORT MENSUEL');

    expect(result.text.startsWith('=== RAPPORT MENSUEL ===')).toBe(true);
  });

  it("utilise le titre par défaut si aucun titre n'est fourni", () => {
    const lines: SummaryReportLine[] = [{ label: 'Ligne', amount: 5 }];

    const result = generateSummaryReport(lines);

    expect(result.text.startsWith('=== RAPPORT DE SYNTHÈSE ===')).toBe(true);
  });

  it("retourne un total de 0 et un texte sans lignes pour une liste vide, sans erreur", () => {
    const result = generateSummaryReport([]);

    expect(result.total).toBe(0);
    expect(result.text).toBe('=== RAPPORT DE SYNTHÈSE ===\nTOTAL: 0.00 €');
  });
});
