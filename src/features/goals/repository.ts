import { MOCK_GOALS } from "./mock-data";
import type { Goal } from "./types";

export interface GoalsRepository {
  list(): Promise<Goal[]>;
}

// Returns cloned goal records through the replaceable repository contract.
export class MockGoalsRepository implements GoalsRepository {
  async list() {
    return MOCK_GOALS.map((goal) => ({
      ...goal,
      targetAmount: { ...goal.targetAmount },
      contributions: goal.contributions.map((item) => ({
        ...item,
        amount: { ...item.amount },
      })),
    }));
  }
}

export const goalsRepository: GoalsRepository = new MockGoalsRepository();
