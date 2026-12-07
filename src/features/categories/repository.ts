import { MOCK_CATEGORIES } from "./mock-data";
import type { Category } from "./types";

export interface CategoriesRepository {
  list(): Promise<Category[]>;
}

// Supplies categories behind the interface used by app pages.
export class MockCategoriesRepository implements CategoriesRepository {
  async list() {
    return MOCK_CATEGORIES.map((category) => ({ ...category }));
  }
}

export const categoriesRepository: CategoriesRepository =
  new MockCategoriesRepository();
