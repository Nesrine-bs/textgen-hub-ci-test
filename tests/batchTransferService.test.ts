import path from 'path';
import { Worker } from 'worker_threads';
import { initDb, getConnection } from '../src/db';

function runTransfer(fromId: number, toId: number, amount: number): Promise<{ ok: boolean; error?: string }> {
  return new Promise((resolve, reject) => {
    const worker = new Worker(path.join(__dirname, 'helpers/transferWorker.ts'), {
      workerData: { fromId, toId, amount },
      execArgv: ['-r', 'ts-node/register'],
    });
    worker.on('message', resolve);
    worker.on('error', reject);
  });
}

// Non-régression Bug #4 (verrou SQL sur transferts opposés concurrents).
// Avant la correction, deux transferts opposés (A->B et B->A) lancés en
// parallèle échouaient de façon intermittente avec "database is locked" :
// le timeout de connexion (100ms) était plus court que le délai métier
// simulé (300ms) dans transfer(). Le réordonnancement des comptes par id
// seul ne suffisait pas (SQLite verrouille la base entière, pas ligne par
// ligne) ; il a fallu aussi porter le timeout à 1000ms.
describe('batchTransferService.transfer - transferts opposés concurrents', () => {
  const NB_RUNS = 10;

  it.each(Array.from({ length: NB_RUNS }, (_, i) => i + 1))(
    'run %i/10 : deux transferts opposés concurrents doivent tous les deux réussir',
    async () => {
      initDb();

      const [result1, result2] = await Promise.all([runTransfer(1, 2, 50), runTransfer(2, 1, 50)]);

      expect(result1.ok).toBe(true);
      expect(result2.ok).toBe(true);

      const db = getConnection();
      const alice = db.prepare('SELECT balance FROM accounts WHERE id = 1').get() as { balance: number };
      const bob = db.prepare('SELECT balance FROM accounts WHERE id = 2').get() as { balance: number };
      db.close();

      expect(alice.balance).toBe(1000);
      expect(bob.balance).toBe(1000);
    }
  );
});
