import type { LucideIcon } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";

export function StatCard({
  label,
  value,
  icon: Icon,
  tone = "default",
}: {
  label: string;
  value: number | string;
  icon: LucideIcon;
  tone?: "default" | "green" | "amber" | "red";
}) {
  const tones = {
    default:
      "bg-slate-100 text-slate-700 dark:bg-slate-800/80 dark:text-slate-200",
    green:
      "bg-emerald-100 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300",
    amber:
      "bg-amber-100 text-amber-700 dark:bg-amber-950/60 dark:text-amber-300",
    red: "bg-red-100 text-red-700 dark:bg-red-950/60 dark:text-red-300",
  } as const;

  return (
    <Card>
      <CardContent className="flex items-center gap-4">
        <div className={cn("rounded-xl p-2.5", tones[tone])}>
          <Icon className="size-5" />
        </div>
        <div className="min-w-0">
          <p className="truncate text-sm text-muted-foreground">{label}</p>
          <p className="text-2xl font-semibold tracking-tight tabular-nums text-foreground">
            {value}
          </p>
        </div>
      </CardContent>
    </Card>
  );
}
