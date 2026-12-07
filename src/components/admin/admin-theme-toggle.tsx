"use client";

import { Monitor, Moon, Sun } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  useAdminTheme,
  type AdminThemePreference,
} from "@/components/admin/admin-theme-provider";
import { cn } from "@/lib/utils";

const OPTIONS: {
  value: AdminThemePreference;
  label: string;
  icon: typeof Sun;
}[] = [
  { value: "light", label: "Claro", icon: Sun },
  { value: "dark", label: "Oscuro", icon: Moon },
  { value: "system", label: "Sistema", icon: Monitor },
];

export function AdminThemeToggle({
  compact = false,
  className,
}: {
  compact?: boolean;
  className?: string;
}) {
  const { theme, resolvedTheme, setTheme, mounted } = useAdminTheme();

  const ActiveIcon = !mounted
    ? Sun
    : theme === "system"
      ? Monitor
      : resolvedTheme === "dark"
        ? Moon
        : Sun;

  const activeLabel = !mounted
    ? "Claro"
    : OPTIONS.find((o) => o.value === theme)?.label ?? "Claro";

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        render={
          <Button
            type="button"
            variant="outline"
            size={compact ? "icon" : "sm"}
            className={cn(
              compact ? "size-9 shrink-0" : "h-9 gap-2 px-2.5",
              className
            )}
            aria-label={`Apariencia: ${activeLabel}`}
            title={`Tema: ${activeLabel}`}
          />
        }
      >
        <ActiveIcon className="size-4 shrink-0" />
        {!compact && <span className="text-xs font-medium">{activeLabel}</span>}
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-40">
        <DropdownMenuGroup>
          <DropdownMenuLabel>Apariencia</DropdownMenuLabel>
          <DropdownMenuSeparator />
          {OPTIONS.map((opt) => {
            const Icon = opt.icon;
            const isActive = theme === opt.value;
            return (
              <DropdownMenuItem
                key={opt.value}
                onClick={() => setTheme(opt.value)}
                className={cn(
                  "cursor-pointer justify-between",
                  isActive && "bg-accent font-medium text-accent-foreground"
                )}
              >
                <span className="flex items-center gap-2">
                  <Icon className="size-4" />
                  {opt.label}
                </span>
                {isActive && (
                  <span className="size-1.5 rounded-full bg-primary" />
                )}
              </DropdownMenuItem>
            );
          })}
        </DropdownMenuGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
