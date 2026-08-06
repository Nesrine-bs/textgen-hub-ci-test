import { LegacyRenderer, ReportLine, ReportType } from '../src/legacy/LegacyRenderer';
import { ReportSender } from '../src/legacy/reportSender';

describe('LegacyRenderer.generate', () => {
  const lines: ReportLine[] = [
    { label: 'Ventes', amount: 1200.5 },
    { label: 'Services', amount: 340 },
  ];
  const renderer = new LegacyRenderer();

  it('génère un rapport journalier avec entête et total', () => {
    const result = renderer.generate('daily', lines);

    expect(result).toContain('=== RAPPORT JOURNALIER ===');
    expect(result).toContain('Ventes: 1200.50 €');
    expect(result).toContain('Services: 340.00 €');
    expect(result.endsWith('TOTAL: 1540.50 €')).toBe(true);
  });

  it('génère un rapport hebdomadaire avec "TOTAL SEMAINE"', () => {
    const result = renderer.generate('weekly', lines);

    expect(result).toContain('=== RAPPORT HEBDOMADAIRE ===');
    expect(result.endsWith('TOTAL SEMAINE: 1540.50 €')).toBe(true);
  });

  it('génère un rapport mensuel avec le total ET la moyenne', () => {
    const result = renderer.generate('monthly', lines);

    expect(result).toContain('=== RAPPORT MENSUEL ===');
    expect(result.endsWith('TOTAL: 1540.50 € (moyenne: 770.25 €)')).toBe(true);
  });

  it('génère un rapport annuel avec "TOTAL ANNÉE"', () => {
    const result = renderer.generate('annual', lines);

    expect(result).toContain('=== RAPPORT ANNUEL ===');
    expect(result.endsWith('TOTAL ANNÉE: 1540.50 €')).toBe(true);
  });

  it('lève une erreur explicite pour un type de rapport inconnu', () => {
    expect(() => renderer.generate('yearly' as ReportType, lines)).toThrow(
      'Type de rapport inconnu: yearly',
    );
  });
});

describe('LegacyRenderer.send', () => {
  it("logue le destinataire et le contenu sans lever d'erreur", () => {
    const logSpy = jest.spyOn(console, 'log').mockImplementation(() => {});
    const renderer = new LegacyRenderer();

    expect(() => renderer.send('daily', 'contenu', 'client@test.fr')).not.toThrow();
    expect(logSpy).toHaveBeenCalled();

    logSpy.mockRestore();
  });

  it('délègue l\'envoi au ReportSender injecté', () => {
    const calls: Array<{ type: string; content: string; recipient: string }> = [];
    const fakeSender: ReportSender = {
      send: (type, content, recipient) => {
        calls.push({ type, content, recipient });
      },
    };
    const renderer = new LegacyRenderer(fakeSender);

    renderer.send('daily', 'contenu', 'client@test.fr');

    expect(calls).toEqual([{ type: 'daily', content: 'contenu', recipient: 'client@test.fr' }]);
  });
});
