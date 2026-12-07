import { Badge } from "@/components/ui/badge";
import {
  PLAN_LABELS,
  STATUS_LABELS,
  type ClubStatus,
  type PlanType,
} from "@/lib/clubs";

export function PlanBadge({ plan }: { plan: PlanType }) {
  return (
    <Badge
      variant="outline"
      className={
        plan === "PRO"
          ? "border-violet-200 bg-violet-50 text-violet-700 dark:border-violet-800/60 dark:bg-violet-950/50 dark:text-violet-300"
          : "border-slate-200 bg-slate-50 text-slate-700 dark:border-slate-700 dark:bg-slate-800/70 dark:text-slate-200"
      }
    >
      {PLAN_LABELS[plan]}
    </Badge>
  );
}

export function StatusBadge({ status }: { status: ClubStatus }) {
  const styles: Record<ClubStatus, string> = {
    ACTIVO:
      "border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-800/60 dark:bg-emerald-950/50 dark:text-emerald-300",
    TRIAL:
      "border-amber-200 bg-amber-50 text-amber-800 dark:border-amber-800/60 dark:bg-amber-950/50 dark:text-amber-300",
    SUSPENDIDO:
      "border-red-200 bg-red-50 text-red-700 dark:border-red-900/60 dark:bg-red-950/50 dark:text-red-300",
  };
  return (
    <Badge variant="outline" className={styles[status]}>
      {STATUS_LABELS[status]}
    </Badge>
  );
}
