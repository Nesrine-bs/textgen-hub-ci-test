import { calculateTTC, Invoice, listOverdueInvoices } from '../src/services/invoice.service';

describe('calculateTTC', () => {
  it('calcule le TTC avec un taux de TVA standard', () => {
    const invoice: Invoice = {
      id: 'INV-1',
      amountHT: 100,
      vatRate: 0.2,
      status: 'sent',
      dueDate: new Date('2026-12-01'),
    };
    expect(calculateTTC(invoice)).toBe(120);
  });
});

describe('listOverdueInvoices', () => {
  // Postérieure aux échéances passées du jeu de démo (2020-xx-xx), antérieure
  // à l'échéance future (2099-01-01) -> déclenche les scénarios 1 à 4.
  const today = new Date('2025-01-01');
  // Antérieure à toutes les échéances du jeu de démo -> aucune facture en retard (scénario 5).
  const beforeAllDueDates = new Date('2019-01-01');

  it('scénario 1 : inclut une facture non payée (sent) en retard', () => {
    const result = listOverdueInvoices(today);
    expect(result.some((invoice) => invoice.id === 'INV-101')).toBe(true);
  });

  it('scénario 1 (bis) : inclut une facture non payée (draft) en retard', () => {
    const result = listOverdueInvoices(today);
    expect(result.some((invoice) => invoice.id === 'INV-102')).toBe(true);
  });

  it('scénario 2 : exclut une facture payée en retard', () => {
    const result = listOverdueInvoices(today);
    expect(result.some((invoice) => invoice.id === 'INV-103')).toBe(false);
  });

  it('scénario 3 : exclut une facture annulée en retard', () => {
    const result = listOverdueInvoices(today);
    expect(result.some((invoice) => invoice.id === 'INV-104')).toBe(false);
  });

  it('scénario 4 : exclut une facture à échéance future', () => {
    const result = listOverdueInvoices(today);
    expect(result.some((invoice) => invoice.id === 'INV-105')).toBe(false);
  });

  it('scénario 5 : retourne un tableau vide quand aucune facture n\'est en retard', () => {
    const result = listOverdueInvoices(beforeAllDueDates);
    expect(result).toEqual([]);
  });
});

// Volontairement absent : tests pour isOverdue, applyLatePenalty,
// canBeCancelled, nextStatus -> couverture initiale < 20% (objectif du module de revue de code & tests dédié).
