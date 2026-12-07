import { goalsRepository } from "@/features/goals/repository";
import { GoalsPageClient } from "@/features/goals/goals-page-client";
import { getJalaliMonthKey } from "@/lib/format/dates";

export const dynamic = "force-dynamic";

export default async function GoalsPage() {
  const goals = await goalsRepository.list();
  return (
    <GoalsPageClient
      goals={goals}
      currentMonth={getJalaliMonthKey(new Date())}
    />
  );
}
