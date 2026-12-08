"use client";

import { useState } from "react";
import Link from "next/link";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { Controller, useForm, useWatch } from "react-hook-form";
import {
  ArrowLeftRight,
  Building2,
  CircleDollarSign,
  Coins,
  Plus,
  Wallet,
  WalletCards,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { toast } from "sonner";
import {
  EmptyState,
  MoneyInput,
  PageHeader,
  SectionCard,
  StatCard,
} from "@/components/dara";
import type { AccountSummary, AccountType } from "@/features/accounts/types";
import type { Transaction } from "@/features/transactions/types";
import { MoneyText } from "@/features/shared/money-text";
import { formatJalaliDate } from "@/lib/format/dates";
import { formatNumberFa } from "@/lib/format/numbers";
import { cn } from "@/lib/utils";
import { integerAmountSchema, toIntegerBigInt } from "@/lib/validation/amount";

const transferSchema = z
  .object({
    fromAccountId: z.string().min(1, "حساب مبدأ را انتخاب کنید."),
    toAccountId: z.string().min(1, "حساب مقصد را انتخاب کنید."),
    amount: integerAmountSchema({
      requiredMessage: "مبلغ انتقال را وارد کنید.",
      positiveMessage: "مبلغ باید بیشتر از صفر باشد.",
    }),
  })
  .refine((value) => value.fromAccountId !== value.toAccountId, {
    path: ["toAccountId"],
    message: "حساب مبدأ و مقصد باید متفاوت باشند.",
  });
type TransferInput = z.input<typeof transferSchema>;
type TransferValues = z.output<typeof transferSchema>;

const addAccountSchema = z.object({
  name: z.string().trim().min(2, "نام حساب را وارد کنید."),
  type: z.enum(["cash", "wallet", "bank"]),
});

const accountIcon = (type: AccountType) =>
  type === "cash" ? Coins : type === "wallet" ? Wallet : Building2;
const accountTypeLabel = (type: AccountType) =>
  type === "cash" ? "نقدی" : type === "wallet" ? "کیف پول" : "بانکی";

export function AccountsPageClient({
  accounts,
  transactions,
  recentMovements,
  summary,
}: {
  accounts: AccountSummary[];
  transactions: Transaction[];
  recentMovements: Transaction[];
  summary: {
    total: AccountSummary["balance"];
    cash: AccountSummary["balance"];
    wallets: AccountSummary["balance"];
    banks: AccountSummary["balance"];
  };
}) {
  const [addOpen, setAddOpen] = useState(false);
  const [detailsId, setDetailsId] = useState<string | null>(null);
  const transferForm = useForm<TransferInput, unknown, TransferValues>({
    resolver: zodResolver(transferSchema),
    defaultValues: { fromAccountId: "", toAccountId: "", amount: undefined },
  });
  const addForm = useForm<z.infer<typeof addAccountSchema>>({
    resolver: zodResolver(addAccountSchema),
    defaultValues: { name: "", type: "bank" },
  });
  const addType = useWatch({ control: addForm.control, name: "type" });
  const sourceId = useWatch({
    control: transferForm.control,
    name: "fromAccountId",
  });
  const destinationId = useWatch({
    control: transferForm.control,
    name: "toAccountId",
  });
  const source = accounts.find((item) => item.account.id === sourceId);
  const movements = recentMovements;
  const handleTransfer = (values: TransferValues) => {
    const account = accounts.find(
      (item) => item.account.id === values.fromAccountId,
    );
    if (
      !account ||
      values.amount === undefined ||
      toIntegerBigInt(values.amount) > BigInt(account.balance.amount)
    ) {
      transferForm.setError("amount", {
        message: "مبلغ از موجودی حساب مبدأ بیشتر است.",
      });
      return;
    }
    toast.info("نمایشی: انتقال ثبت نشد");
    transferForm.reset();
  };

  return (
    <main className="mx-auto w-full max-w-[1600px] space-y-6 px-4 py-6 sm:px-6 lg:px-8">
      <PageHeader
        title="حساب‌ها"
        subtitle="حساب‌ها و موجودی‌های نمونهٔ شما"
        icon={WalletCards}
        action={
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="info">داده نمایشی</Badge>
            <Dialog open={addOpen} onOpenChange={setAddOpen}>
              <DialogTrigger asChild>
                <Button>
                  <Plus className="me-2 size-4" />
                  افزودن حساب
                </Button>
              </DialogTrigger>
              <DialogContent dir="rtl">
                <DialogHeader>
                  <DialogTitle>افزودن حساب نمایشی</DialogTitle>
                  <DialogDescription>
                    فرم فقط برای نمایش است و چیزی ذخیره نمی‌کند.
                  </DialogDescription>
                </DialogHeader>
                <form
                  className="space-y-4"
                  onSubmit={addForm.handleSubmit(() => {
                    toast.info("نمایشی: حساب ذخیره نشد");
                    setAddOpen(false);
                  })}
                >
                  <div className="space-y-2">
                    <Label htmlFor="account-name">نام حساب</Label>
                    <Input
                      id="account-name"
                      {...addForm.register("name")}
                      placeholder="مثلاً حساب روزمره"
                    />
                    {addForm.formState.errors.name && (
                      <p className="text-danger text-xs">
                        {addForm.formState.errors.name.message}
                      </p>
                    )}
                  </div>
                  <div className="space-y-2">
                    <Label>نوع حساب</Label>
                    <Select
                      value={addType}
                      onValueChange={(value) =>
                        addForm.setValue("type", value as AccountType)
                      }
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="cash">نقدی</SelectItem>
                        <SelectItem value="wallet">کیف پول</SelectItem>
                        <SelectItem value="bank">بانکی</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <DialogFooter>
                    <Button type="submit">ثبت نمایشی</Button>
                  </DialogFooter>
                </form>
              </DialogContent>
            </Dialog>
          </div>
        }
      />

      <section
        aria-label="خلاصه حساب‌ها"
        className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4"
      >
        <StatCard
          title="موجودی کل"
          value={<MoneyText value={summary.total} />}
          icon={WalletCards}
          className="surface-glow"
        />
        <StatCard
          title="نقدی"
          value={<MoneyText value={summary.cash} />}
          icon={Coins}
        />
        <StatCard
          title="کیف پول"
          value={<MoneyText value={summary.wallets} />}
          icon={Wallet}
        />
        <StatCard
          title="بانکی"
          value={<MoneyText value={summary.banks} />}
          icon={Building2}
        />
      </section>

      {!accounts.length ? (
        <EmptyState
          title="حسابی وجود ندارد"
          description="حساب‌های نمایشی بعداً اینجا دیده می‌شوند."
        />
      ) : (
        <section
          aria-label="فهرست حساب‌ها"
          className="grid gap-4 md:grid-cols-2 xl:grid-cols-4"
        >
          {accounts.map(({ account, balance }) => {
            const Icon = accountIcon(account.type);
            return (
              <article
                key={account.id}
                className="surface-glow rounded-2xl border p-5"
              >
                <div className="flex items-start justify-between gap-3">
                  <span className="bg-primary/10 text-primary grid size-11 place-items-center rounded-xl">
                    <Icon className="size-5" aria-hidden="true" />
                  </span>
                  <Badge variant="neutral">
                    {accountTypeLabel(account.type)}
                  </Badge>
                </div>
                <h2 className="mt-4 text-base font-semibold">{account.name}</h2>
                <p className="text-caption text-muted-foreground mt-1">
                  {account.institution ?? "حساب شخصی"}
                </p>
                <p className="mt-5 text-lg font-bold">
                  <MoneyText value={balance} />
                </p>
                <Dialog
                  open={detailsId === account.id}
                  onOpenChange={(open) =>
                    setDetailsId(open ? account.id : null)
                  }
                >
                  <DialogTrigger asChild>
                    <Button variant="ghost" size="sm" className="mt-3">
                      جزئیات حساب
                    </Button>
                  </DialogTrigger>
                  <DialogContent dir="rtl">
                    <DialogHeader>
                      <DialogTitle>{account.name}</DialogTitle>
                      <DialogDescription>
                        اطلاعات نمایشی حساب؛ داده‌ها ذخیره یا همگام‌سازی
                        نمی‌شوند.
                      </DialogDescription>
                    </DialogHeader>
                    <div className="rounded-xl border p-4">
                      <p className="text-caption text-muted-foreground">
                        موجودی محاسبه‌شده
                      </p>
                      <p className="mt-2 font-bold">
                        <MoneyText value={balance} />
                      </p>
                      <p className="text-caption text-muted-foreground mt-3">
                        تعداد تراکنش مرتبط:{" "}
                        {formatNumberFa(
                          transactions.filter((tx) =>
                            tx.type === "transfer"
                              ? tx.fromAccountId === account.id ||
                                tx.toAccountId === account.id
                              : tx.accountId === account.id,
                          ).length,
                        )}
                      </p>
                    </div>
                  </DialogContent>
                </Dialog>
              </article>
            );
          })}
        </section>
      )}

      <section className="grid gap-5 xl:grid-cols-[minmax(0,1.3fr)_minmax(20rem,1fr)]">
        <SectionCard title="انتقال بین حساب‌ها" icon={ArrowLeftRight}>
          <p className="text-caption text-muted-foreground mb-4">
            فرم نمایشی؛ انتقالی ذخیره نمی‌شود.
          </p>
          <form
            className="space-y-4"
            onSubmit={transferForm.handleSubmit(handleTransfer)}
          >
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label>حساب مبدأ</Label>
                <Select
                  value={sourceId}
                  onValueChange={(value) =>
                    transferForm.setValue("fromAccountId", value, {
                      shouldValidate: true,
                    })
                  }
                >
                  <SelectTrigger>
                    <SelectValue placeholder="انتخاب حساب" />
                  </SelectTrigger>
                  <SelectContent>
                    {accounts.map(({ account, balance }) => (
                      <SelectItem key={account.id} value={account.id}>
                        {account.name} · {formatNumberFa(balance.amount)} تومان
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                {transferForm.formState.errors.fromAccountId && (
                  <p className="text-danger text-xs">
                    {transferForm.formState.errors.fromAccountId.message}
                  </p>
                )}
              </div>
              <div className="space-y-2">
                <Label>حساب مقصد</Label>
                <Select
                  value={destinationId}
                  onValueChange={(value) =>
                    transferForm.setValue("toAccountId", value, {
                      shouldValidate: true,
                    })
                  }
                >
                  <SelectTrigger>
                    <SelectValue placeholder="انتخاب حساب" />
                  </SelectTrigger>
                  <SelectContent>
                    {accounts
                      .filter(({ account }) => account.id !== sourceId)
                      .map(({ account }) => (
                        <SelectItem key={account.id} value={account.id}>
                          {account.name}
                        </SelectItem>
                      ))}
                  </SelectContent>
                </Select>
                {transferForm.formState.errors.toAccountId && (
                  <p className="text-danger text-xs">
                    {transferForm.formState.errors.toAccountId.message}
                  </p>
                )}
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="transfer-amount">مبلغ انتقال</Label>
              <Controller
                control={transferForm.control}
                name="amount"
                render={({ field, fieldState, formState }) => (
                  <MoneyInput
                    id="transfer-amount"
                    value={field.value}
                    onChange={field.onChange}
                    onBlur={field.onBlur}
                    max={source?.balance.amount}
                    helperAmount
                    placeholder="مبلغ را وارد کنید"
                    error={
                      fieldState.isTouched || formState.isSubmitted
                        ? fieldState.error?.message
                        : undefined
                    }
                  />
                )}
              />
              {source && (
                <p className="text-caption text-muted-foreground">
                  موجودی مبدأ: <MoneyText value={source.balance} />
                </p>
              )}
            </div>
            <Button type="submit">
              <ArrowLeftRight className="me-2 size-4" />
              نمایش انتقال
            </Button>
          </form>
        </SectionCard>

        <SectionCard
          title="گردش‌های اخیر"
          icon={CircleDollarSign}
          action={
            <Link
              href="/transactions"
              className={cn(buttonVariants({ variant: "ghost", size: "sm" }))}
            >
              همهٔ تراکنش‌ها
              <ArrowLeftRight className="ms-2 size-4" />
            </Link>
          }
        >
          {!movements.length ? (
            <EmptyState
              title="گردشی ثبت نشده"
              description="تراکنش‌های نمایشی در این بخش دیده می‌شوند."
            />
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[34rem] text-sm">
                <thead>
                  <tr className="text-muted-foreground border-b text-start">
                    <th className="py-3 pe-3 font-medium">شرح</th>
                    <th className="py-3 pe-3 font-medium">نوع</th>
                    <th className="py-3 pe-3 font-medium">تاریخ</th>
                    <th className="py-3 text-end font-medium">مبلغ</th>
                  </tr>
                </thead>
                <tbody>
                  {movements.map((tx) => {
                    const label =
                      tx.type === "income"
                        ? "درآمد"
                        : tx.type === "expense"
                          ? "هزینه"
                          : "انتقال";
                    const amountTone =
                      tx.status === "void"
                        ? "text-muted-foreground line-through"
                        : tx.type === "income"
                          ? "text-success"
                          : tx.type === "expense"
                            ? "text-danger"
                            : "text-info";
                    return (
                      <tr key={tx.id} className="border-b last:border-0">
                        <td className="max-w-48 truncate py-3 pe-3">
                          {tx.description}
                        </td>
                        <td className="py-3 pe-3">
                          {label}
                          {tx.status === "void" ? " · باطل" : ""}
                        </td>
                        <td className="py-3 pe-3 whitespace-nowrap">
                          {formatJalaliDate(tx.date, "short")}
                        </td>
                        <td
                          className={cn(
                            "py-3 text-end font-medium whitespace-nowrap",
                            amountTone,
                          )}
                        >
                          <MoneyText
                            value={
                              tx.type === "expense"
                                ? { ...tx.amount, amount: -tx.amount.amount }
                                : tx.amount
                            }
                            showPositiveSign={tx.type === "income"}
                          />
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </SectionCard>
      </section>
    </main>
  );
}
