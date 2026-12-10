import { Badge } from "@/components/ui/badge";
import {
  PLAN_LABELS,
  STATUS_LABELS,
  type ClubStatus,
  type PlanType,
} from "@/lib/clubs";

export function PlanBadge({ plan }: { plan: PlanType }) {
  const styles: Record<PlanType, string> = {
    BASICO:
      "border-zinc-200 bg-zinc-50 text-zinc-700 dark:border-zinc-700 dark:bg-zinc-800/70 dark:text-zinc-200",
    CLUB: "border-blue-200 bg-blue-50 text-blue-700 dark:border-blue-800/60 dark:bg-blue-950/50 dark:text-blue-300",
    PRO: "border-violet-200 bg-violet-50 text-violet-700 dark:border-violet-800/60 dark:bg-violet-950/50 dark:text-violet-300",
  };
  return (
    <Badge variant="outline" className={styles[plan]}>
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
