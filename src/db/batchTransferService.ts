import { getConnection } from '../db';

/**
 * Transfert de fonds entre deux comptes.
 */

export function transfer(fromId: number, toId: number, amount: number): void {
  const db = getConnection(1000); // > délai métier simulé (300ms) : laisse le temps au verrou de se libérer

  db.prepare('BEGIN IMMEDIATE').run();
  try {
    const from = db.prepare('SELECT balance FROM accounts WHERE id = ?').get(fromId) as
      | { balance: number }
      | undefined;
    if (!from || from.balance < amount) {
      throw new Error('Solde insuffisant');
    }

    // Comptes toujours touchés dans le même ordre (id croissant), quel que
    // soit le sens du transfert, pour éviter l'attente circulaire entre deux
    // transferts opposés (Bug #4).
    const firstId = Math.min(fromId, toId);
    const secondId = Math.max(fromId, toId);
    const deltaFor = (id: number) => (id === fromId ? -amount : amount);

    db.prepare('UPDATE accounts SET balance = balance + ? WHERE id = ?').run(deltaFor(firstId), firstId);

    // ... délai métier simulé avant de verrouiller le second compte
    // (dans un vrai système : appel à un service de frais, anti-fraude, etc.)
    const busyUntil = Date.now() + 300;
    while (Date.now() < busyUntil) {
      /* travail simulé */
    }

    db.prepare('UPDATE accounts SET balance = balance + ? WHERE id = ?').run(deltaFor(secondId), secondId);
    db.prepare('COMMIT').run();
  } catch (err) {
    db.prepare('ROLLBACK').run();
    throw err;
  } finally {
    db.close();
  }
}
