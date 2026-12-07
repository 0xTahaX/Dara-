import { MOCK_TRANSACTIONS } from "./mock-data";
import type { Transaction } from "./types";

export interface TransactionsRepository {
  list(): Promise<Transaction[]>;
}

// Exposes mock ledger records behind the future-swappable repository contract.
export class MockTransactionsRepository implements TransactionsRepository {
  async list() {
    return MOCK_TRANSACTIONS.map((transaction) => ({ ...transaction }));
  }
}

export const transactionsRepository: TransactionsRepository =
  new MockTransactionsRepository();
