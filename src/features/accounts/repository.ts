import { MOCK_ACCOUNTS } from "./mock-data";
import type { Account } from "./types";

export interface AccountsRepository {
  list(): Promise<Account[]>;
}

// Supplies account records through an interface that can be replaced in Phase 8.
export class MockAccountsRepository implements AccountsRepository {
  async list() {
    return MOCK_ACCOUNTS.map((account) => ({ ...account }));
  }
}

export const accountsRepository: AccountsRepository =
  new MockAccountsRepository();
