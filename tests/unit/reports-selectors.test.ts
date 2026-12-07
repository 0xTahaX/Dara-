import { describe, expect, it } from "vitest";
import { getBestMonth, getSavingsRate } from "@/features/reports/selectors";

describe("report selectors", () => {
  it("keeps signed savings-rate precision until presentation and handles zero income", () => {
    expect(
      getSavingsRate(
        { amount: 3, currency: "IRT" },
        { amount: 1, currency: "IRT" },
      ),
    ).toBeCloseTo(100 / 3);
    expect(
      getSavingsRate(
        { amount: 3, currency: "IRT" },
        { amount: -1, currency: "IRT" },
      ),
    ).toBeCloseTo(-100 / 3);
    expect(
      getSavingsRate(
        { amount: 0, currency: "IRT" },
        { amount: 0, currency: "IRT" },
      ),
    ).toBe(0);
  });

  it("selects the best month from the supplied trend and handles empty data", () => {
    expect(
      getBestMonth([
        { month: "1405-07", income: 100, expense: 60 },
        { month: "1405-08", income: 80, expense: 20 },
      ])?.month,
    ).toBe("1405-08");
    expect(getBestMonth([])).toBeUndefined();
  });
});
