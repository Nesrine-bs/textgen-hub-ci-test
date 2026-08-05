import { OrderQueue, Order } from "../src/async/jobQueue";

// Non-régression Bug #3 (race condition sur processedCount - voir historique
// Git). processOrder incrémentait processedCount via lecture puis écriture
// séparées par un await, ce qui perdait des incréments quand plusieurs
// commandes étaient traitées en parallèle via Promise.all.
describe("OrderQueue.processAll - traitement parallèle", () => {
  const NB_ORDERS = 10;
  const NB_RUNS = 20;

  function buildOrders(n: number): Order[] {
    return Array.from({ length: n }, (_, i) => ({ id: `order-${i}`, amount: 10 }));
  }

  it.each(Array.from({ length: NB_RUNS }, (_, i) => i + 1))(
    "run %i/20 : processedCount doit correspondre au nombre de commandes traitées en parallèle",
    async () => {
      const queue = new OrderQueue();
      const orders = buildOrders(NB_ORDERS);

      await queue.processAll(orders);

      // Le tableau, lui, est toujours complet (pas d'await autour du push) :
      // ça isole le problème sur le compteur, pas sur la liste des commandes.
      expect(queue.getProcessedOrders()).toHaveLength(NB_ORDERS);

      // Assertion qui échoue tant que le Bug #3 (lecture/écriture non atomique
      // de processedCount) n'est pas corrigé.
      expect(queue.getProcessedCount()).toBe(NB_ORDERS);
    }
  );
});
