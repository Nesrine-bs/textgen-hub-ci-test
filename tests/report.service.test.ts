import { groupByDay, totalForDay, Transaction } from '../src/services/report.service';

// Non-régression pour le symptôme « les rapports du lundi sont faux »
// (Bug #2, fuseau horaire — voir historique Git). groupByDay regroupe
// désormais par jour UTC, indépendamment du fuseau horaire du serveur. Ces
// tests forcent le fuseau du serveur à Europe/Paris (UTC+2 en été) pour
// vérifier qu'une transaction tardive du dimanche (23h30 UTC) reste bien
// comptée le dimanche.
describe('groupByDay (non-régression Bug #2 - fuseau horaire)', () => {
  const originalTZ = process.env.TZ;

  beforeAll(() => {
    process.env.TZ = 'Europe/Paris';
  });

  afterAll(() => {
    process.env.TZ = originalTZ;
  });

  // Dimanche 19/07/2026 23h30 UTC -> lundi 20/07/2026 01h30 en heure de Paris (UTC+2).
  const sundayLateUTC: Transaction = {
    timestampUTC: '2026-07-19T23:30:00Z',
    amount: 100,
  };

  // Lundi 20/07/2026 10h00 UTC -> lundi 20/07/2026 12h00 en heure de Paris.
  const mondayMorningUTC: Transaction = {
    timestampUTC: '2026-07-20T10:00:00Z',
    amount: 50,
  };

  it('classe une transaction de dimanche 23h30 UTC dans le groupe du dimanche, pas du lundi', () => {
    const groups = groupByDay([sundayLateUTC, mondayMorningUTC]);

    expect(groups['19/07/2026']).toEqual([sundayLateUTC]);
    expect(groups['20/07/2026']).toEqual([mondayMorningUTC]);
  });

  it('ne gonfle pas le total du lundi avec une transaction de dimanche', () => {
    const transactions = [sundayLateUTC, mondayMorningUTC];

    expect(totalForDay(transactions, '20/07/2026')).toBe(50);
    expect(totalForDay(transactions, '19/07/2026')).toBe(100);
  });
});
