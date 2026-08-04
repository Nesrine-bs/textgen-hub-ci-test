/**
 * Service de gestion des factures.
 * Couverture initiale volontairement faible (< 20%) — seule `calculateTTC`
 * est testée (voir tests/invoice.service.test.ts). Objectif du module de revue de code & tests dédié :
 * générer les tests manquants et dépasser 70% de couverture.
 */

export interface Invoice {
  id: string;
  amountHT: number;
  vatRate: number; // ex: 0.20 pour 20%
  status: 'draft' | 'sent' | 'paid' | 'cancelled';
  dueDate: Date;
}

/**
 * Liste de factures de démo en mémoire (pas de persistance), sur le modèle
 * du tableau `users: User[]` de `src/services/auth.service.ts`.
 * Couvre les 4 statuts ainsi que des échéances passées et futures.
 */
const invoices: Invoice[] = [
  { id: 'INV-101', amountHT: 500, vatRate: 0.2, status: 'sent', dueDate: new Date('2020-01-01') },
  { id: 'INV-102', amountHT: 800, vatRate: 0.2, status: 'draft', dueDate: new Date('2020-02-01') },
  { id: 'INV-103', amountHT: 300, vatRate: 0.2, status: 'paid', dueDate: new Date('2020-03-01') },
  { id: 'INV-104', amountHT: 450, vatRate: 0.2, status: 'cancelled', dueDate: new Date('2020-04-01') },
  { id: 'INV-105', amountHT: 620, vatRate: 0.2, status: 'sent', dueDate: new Date('2099-01-01') },
];

export function calculateTTC(invoice: Invoice): number {
  return Math.round(invoice.amountHT * (1 + invoice.vatRate) * 100) / 100;
}

export function isOverdue(invoice: Invoice, today: Date = new Date()): boolean {
  if (invoice.status === 'paid' || invoice.status === 'cancelled') return false;
  return invoice.dueDate.getTime() < today.getTime();
}

export function listOverdueInvoices(today: Date = new Date()): Invoice[] {
  return invoices.filter((invoice) => isOverdue(invoice, today));
}

export function applyLatePenalty(invoice: Invoice, today: Date = new Date()): number {
  const ttc = calculateTTC(invoice);
  if (!isOverdue(invoice, today)) return ttc;
  const daysLate = Math.floor((today.getTime() - invoice.dueDate.getTime()) / 86_400_000);
  const penaltyRate = daysLate > 30 ? 0.1 : daysLate > 10 ? 0.05 : 0.01;
  return Math.round(ttc * (1 + penaltyRate) * 100) / 100;
}

export function canBeCancelled(invoice: Invoice): boolean {
  return invoice.status === 'draft' || invoice.status === 'sent';
}

export function nextStatus(invoice: Invoice): Invoice['status'] {
  switch (invoice.status) {
    case 'draft':
      return 'sent';
    case 'sent':
      return 'paid';
    case 'paid':
      return 'paid';
    case 'cancelled':
      return 'cancelled';
  }
}
