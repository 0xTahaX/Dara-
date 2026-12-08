// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import {
  JalaliDatePicker,
  JalaliDateRangePicker,
  MoneyInput,
} from "@/components/dara";
import {
  formatIsoDateJalali,
  getJalaliRangePreset,
} from "@/lib/format/jalali-date";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { GoalsPageClient } from "@/features/goals/goals-page-client";
import {
  MOCK_INSTALLMENT_PAYMENTS,
  MOCK_INSTALLMENTS,
  MOCK_INSTALLMENT_PLANS,
} from "@/features/installments/mock-data";
import { InstallmentsPageClient } from "@/features/installments/installments-page-client";
import { NewTransactionDialog } from "@/features/transactions/new-transaction-dialog";
import { TransactionsPageClient } from "@/features/transactions/transactions-page-client";
import { MOCK_ACCOUNTS } from "@/features/accounts/mock-data";
import { MOCK_CATEGORIES } from "@/features/categories/mock-data";
import { AccountsPageClient } from "@/features/accounts/accounts-page-client";
import { getAccountOverview } from "@/features/accounts/selectors";
import AppError from "@/app/(app)/error";

vi.mock("@/components/ui/chart", () => {
  const passthrough = ({ children }: { children?: React.ReactNode }) => (
    <div>{children}</div>
  );
  return {
    Cell: () => null,
    ChartContainer: passthrough,
    ChartTooltip: () => null,
    Pie: passthrough,
    PieChart: passthrough,
    ResponsiveContainer: passthrough,
  };
});

afterEach(() => {
  cleanup();
  window.innerWidth = 1024;
  vi.restoreAllMocks();
  vi.unstubAllEnvs();
});

const dateValues = [
  ["undefined", undefined],
  ["null", null],
  ["empty", ""],
  ["valid ISO", "2025-03-20"],
  ["invalid", "not-a-date"],
] as const;

describe.each(dateValues)(
  "JalaliDatePicker opens for %s value",
  (_name, value) => {
    it("renders a calendar without throwing", async () => {
      const user = userEvent.setup();
      render(
        <JalaliDatePicker
          value={value as string | undefined}
          onChange={vi.fn()}
          label="تاریخ آزمایشی"
        />,
      );

      await user.click(screen.getByRole("button", { name: "تاریخ آزمایشی" }));
      expect(await screen.findByRole("grid")).toBeInTheDocument();
    });
  },
);

describe("Jalali calendar behavior", () => {
  it("has seven weekday headings, 31 day cells, and selects a day", async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(
      <JalaliDatePicker
        value="2025-03-21"
        onChange={onChange}
        label="تاریخ انتخابی"
      />,
    );

    await user.click(screen.getByRole("button", { name: "تاریخ انتخابی" }));
    const dialog = await screen.findByRole("dialog", { name: "تاریخ انتخابی" });
    expect(dialog).toHaveClass(
      "bg-popover",
      "border-border",
      "shadow-xl",
      "z-50",
    );
    const grid = await screen.findByRole("grid");
    expect(within(grid).getAllByRole("columnheader")).toHaveLength(7);
    const dayButtons = within(grid)
      .getAllByRole("gridcell")
      .filter((cell) => cell.tagName === "BUTTON");
    expect(dayButtons).toHaveLength(31);
    expect(grid.querySelector('[role="row"]')).toHaveClass("grid-cols-7");

    await user.click(
      within(grid).getByRole("gridcell", {
        name: formatIsoDateJalali("2025-03-22", true),
      }),
    );
    expect(onChange).toHaveBeenCalledWith("2025-03-22");
  });

  it("supports arrow, Enter and Escape keyboard controls", async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(
      <JalaliDatePicker
        value="2025-03-20"
        onChange={onChange}
        label="تاریخ صفحه‌کلید"
      />,
    );

    await user.click(screen.getByRole("button", { name: "تاریخ صفحه‌کلید" }));
    await screen.findByRole("grid");
    await user.keyboard("{ArrowRight}{Enter}");
    expect(onChange).toHaveBeenCalled();

    await user.click(screen.getByRole("button", { name: "تاریخ صفحه‌کلید" }));
    await screen.findByRole("grid");
    await user.keyboard("{Escape}");
    expect(screen.queryByRole("grid")).not.toBeInTheDocument();
  });

  it("ignores malformed optional bounds instead of converting them", async () => {
    const user = userEvent.setup();
    render(
      <JalaliDatePicker
        value="2025-03-21"
        min=""
        max="not-an-iso-date"
        onChange={vi.fn()}
        label="تاریخ با مرز نامعتبر"
      />,
    );
    await user.click(
      screen.getByRole("button", { name: "تاریخ با مرز نامعتبر" }),
    );
    expect(await screen.findByRole("grid")).toBeInTheDocument();
  });

  it("disables days outside the inclusive min/max range", async () => {
    const user = userEvent.setup();
    render(
      <JalaliDatePicker
        value="2025-04-05"
        min="2025-04-03"
        max="2025-04-10"
        onChange={vi.fn()}
        label="تاریخ محدود"
      />,
    );

    await user.click(screen.getByRole("button", { name: "تاریخ محدود" }));
    const grid = await screen.findByRole("grid");
    expect(
      within(grid).getByRole("gridcell", {
        name: formatIsoDateJalali("2025-04-02", true),
      }),
    ).toBeDisabled();
    expect(
      within(grid).getByRole("gridcell", {
        name: formatIsoDateJalali("2025-04-03", true),
      }),
    ).toBeEnabled();
    expect(
      within(grid).getByRole("gridcell", {
        name: formatIsoDateJalali("2025-04-11", true),
      }),
    ).toBeDisabled();
  });
});

describe("JalaliDateRangePicker", () => {
  it.each([
    ["undefined", undefined],
    ["null", null],
    ["empty range", {}],
    ["empty endpoints", { from: "", to: "" }],
    ["valid ISO", { from: "2025-03-20", to: "2025-03-21" }],
    ["invalid endpoint", { from: "not-a-date", to: undefined }],
  ])("opens for %s range value", async (_name, value) => {
    const user = userEvent.setup();
    render(
      <JalaliDateRangePicker
        value={value as { from?: string; to?: string }}
        onChange={vi.fn()}
        label="بازهٔ آزمایشی"
      />,
    );
    await user.click(screen.getByRole("button", { name: "بازهٔ آزمایشی" }));
    expect(await screen.findByRole("grid")).toBeInTheDocument();
    expect(
      screen.getByRole("columnheader", { name: "شنبه" }),
    ).toBeInTheDocument();
  });

  it("applies a preset and keeps the calendar in a seven-column grid", async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(
      <JalaliDateRangePicker
        value={{}}
        onChange={onChange}
        label="فیلتر تاریخ"
      />,
    );
    await user.click(screen.getByRole("button", { name: "فیلتر تاریخ" }));
    const dialog = await screen.findByRole("dialog", { name: "فیلتر تاریخ" });
    expect(dialog).toHaveAttribute("dir", "rtl");
    expect(dialog).toHaveClass("w-[min(44rem,calc(100vw-2rem))]");
    const grid = await screen.findByRole("grid");
    expect(grid.querySelector('[role="row"]')).toHaveClass("grid-cols-7");
    const presets = screen.getByRole("complementary", {
      name: "بازه‌های آماده",
    });
    expect(presets.parentElement?.firstElementChild).toBe(presets);
    await user.click(within(presets).getByRole("button", { name: "امروز" }));
    expect(onChange).toHaveBeenCalledWith(getJalaliRangePreset("today"));
  });

  it("uses the bottom Sheet and a stacked range layout at 375px", async () => {
    const user = userEvent.setup();
    window.innerWidth = 375;
    render(
      <JalaliDateRangePicker value={{}} onChange={vi.fn()} label="بازه گوشی" />,
    );
    await user.click(screen.getByRole("button", { name: "بازه گوشی" }));
    const dialog = await screen.findByRole("dialog", { name: "بازه گوشی" });
    expect(dialog).toHaveAttribute("data-slot", "sheet-content");
    expect(await screen.findByRole("grid")).toBeInTheDocument();
    const presets = screen.getByRole("complementary", {
      name: "بازه‌های آماده",
    });
    expect(presets.parentElement).toHaveClass(
      "grid",
      "md:grid-cols-[minmax(19rem,1fr)_9rem]",
    );
  });
});

describe("MoneyInput and popover theme token", () => {
  it.each([undefined, null])("renders a blank money value (%s)", (value) => {
    render(<MoneyInput value={value} onChange={vi.fn()} aria-label="مبلغ" />);
    expect(screen.getByRole("textbox", { name: "مبلغ" })).toHaveValue("");
  });

  it("accepts editing while retaining the numeric callback", async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(<MoneyInput value={1234} onChange={onChange} aria-label="مبلغ" />);
    const input = screen.getByRole("textbox", { name: "مبلغ" });
    await user.click(input);
    await user.keyboard("{Control>}a{/Control}5678");
    expect(onChange).toHaveBeenLastCalledWith(5678);
  });

  it("maps opaque popover colors in both theme palettes and overlay primitives", () => {
    const css = readFileSync(
      resolve(process.cwd(), "src/app/globals.css"),
      "utf8",
    );
    expect(css).toContain("--color-popover: var(--popover)");
    expect(css).toContain(
      "--color-popover-foreground: var(--popover-foreground)",
    );
    expect(css).toMatch(/:root\s*\{[^}]*--popover:\s*#[\da-f]{6}/i);
    expect(css).toMatch(/\.dark\s*\{[^}]*--popover:\s*#[\da-f]{6}/i);

    for (const component of [
      "dialog",
      "dropdown-menu",
      "select",
      "sheet",
      "tooltip",
    ]) {
      const source = readFileSync(
        resolve(process.cwd(), `src/components/ui/${component}.tsx`),
        "utf8",
      );
      expect(source).toContain("bg-popover");
      expect(source).toContain("text-popover-foreground");
      expect(source).toContain("border-border");
      expect(source).toContain("z-50");
      expect(source).toContain("shadow-");
    }
  });
});

describe("real form picker entry points", () => {
  it("opens the date picker in the new-goal dialog", async () => {
    const user = userEvent.setup();
    render(<GoalsPageClient goals={[]} currentMonth="1405-09" />);
    await user.click(screen.getByRole("button", { name: "ایجاد هدف جدید" }));
    await user.click(screen.getByRole("button", { name: "تاریخ شروع هدف" }));
    expect(await screen.findByRole("grid")).toBeInTheDocument();
  });

  it("opens the date picker in the new-transaction dialog", async () => {
    const user = userEvent.setup();
    render(
      <NewTransactionDialog
        accounts={MOCK_ACCOUNTS}
        categories={MOCK_CATEGORIES}
      />,
    );
    await user.click(screen.getByRole("button", { name: "ثبت تراکنش جدید" }));
    await user.click(screen.getByRole("button", { name: "تاریخ تراکنش" }));
    expect(await screen.findByRole("grid")).toBeInTheDocument();
  });

  it("opens the date picker in the installment creation dialog", async () => {
    const user = userEvent.setup();
    render(
      <InstallmentsPageClient
        plans={MOCK_INSTALLMENT_PLANS}
        installments={MOCK_INSTALLMENTS}
        payments={MOCK_INSTALLMENT_PAYMENTS}
        today="2026-12-07"
      />,
    );
    await user.click(screen.getByRole("button", { name: "افزودن خرید قسطی" }));
    await user.click(
      screen.getByRole("button", { name: "تاریخ شروع طرح اقساط" }),
    );
    expect(await screen.findByRole("grid")).toBeInTheDocument();
  });

  it("opens the date picker in quick-pay and the transactions filter", async () => {
    const user = userEvent.setup();
    render(
      <InstallmentsPageClient
        plans={MOCK_INSTALLMENT_PLANS}
        installments={MOCK_INSTALLMENTS}
        payments={MOCK_INSTALLMENT_PAYMENTS}
        today="2026-12-07"
      />,
    );
    await user.click(
      screen.getByRole("button", { name: "تاریخ نمایشی پرداخت" }),
    );
    expect(await screen.findByRole("grid")).toBeInTheDocument();
    cleanup();

    render(
      <TransactionsPageClient
        transactions={[]}
        accounts={MOCK_ACCOUNTS}
        categories={MOCK_CATEGORIES}
        period={{ startDate: "1405-09-01", endDate: "1405-09-30" }}
      />,
    );
    await user.click(
      screen.getByRole("button", { name: "بازهٔ تاریخ تراکنش‌ها" }),
    );
    expect(await screen.findByRole("grid")).toBeInTheDocument();
    expect(
      screen.getByRole("complementary", { name: "بازه‌های آماده" }),
    ).toBeInTheDocument();
  });

  it("renders the account transfer form with its actual money input", () => {
    const overview = getAccountOverview(MOCK_ACCOUNTS, []);
    render(
      <AccountsPageClient
        accounts={overview.balances}
        transactions={[]}
        recentMovements={[]}
        summary={{
          total: overview.total,
          cash: overview.cash,
          wallets: overview.wallets,
          banks: overview.banks,
        }}
      />,
    );
    expect(
      screen.getByRole("textbox", { name: "مبلغ انتقال" }),
    ).toBeInTheDocument();
  });
});

describe("app error boundary", () => {
  it("logs the original error and only exposes its message in development", () => {
    const error = new Error("internal test detail");
    const log = vi.spyOn(console, "error").mockImplementation(() => undefined);
    vi.stubEnv("NODE_ENV", "development");
    render(<AppError error={error} retry={vi.fn()} />);
    expect(log).toHaveBeenCalledWith(error);
    expect(screen.getByText("internal test detail")).toBeInTheDocument();

    cleanup();
    vi.stubEnv("NODE_ENV", "production");
    render(<AppError error={error} retry={vi.fn()} />);
    expect(screen.queryByText("internal test detail")).not.toBeInTheDocument();
  });
});
