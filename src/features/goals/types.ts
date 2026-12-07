import type { Money } from "@/features/shared/types";

export type GoalPriority = "high" | "medium" | "low";
export type GoalStatus = "in_progress" | "completed";
export type GoalIconKey = "car" | "plane" | "laptop" | "graduation";

export type GoalContribution = {
  id: string;
  date: string;
  amount: Money;
};

export type Goal = {
  id: string;
  title: string;
  targetAmount: Money;
  startDate: string;
  dueDate: string;
  priority: GoalPriority;
  status: GoalStatus;
  icon: GoalIconKey;
  gradient: "green" | "blue" | "violet" | "amber";
  contributions: GoalContribution[];
};
