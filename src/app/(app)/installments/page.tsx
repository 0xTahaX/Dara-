import { InstallmentsPageClient } from "@/features/installments/installments-page-client";
import { installmentsRepository } from "@/features/installments/repository";

export const dynamic = "force-dynamic";

export default async function InstallmentsPage() {
  const [plans, installments, payments] = await Promise.all([
    installmentsRepository.listPlans(),
    installmentsRepository.listInstallments(),
    installmentsRepository.listPayments(),
  ]);

  return (
    <InstallmentsPageClient
      plans={plans}
      installments={installments}
      payments={payments}
      today={new Date().toISOString()}
    />
  );
}
