"use client";

import { Check, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import {
  CURATED_CLUB_COLORS,
  findCuratedColorByHex,
} from "@/lib/club-colors";
import { isDarkHexColor } from "@/lib/club-theme";
import type { AppLocale } from "@/lib/i18n/types";
import { cn } from "@/lib/utils";

type ClubColorPickerProps = {
  id: string;
  name: string;
  label: string;
  value: string;
  onChange: (hex: string) => void;
  locale?: AppLocale;
  optional?: boolean;
  noneLabel?: string;
  clearLabel?: string;
  legacyNoteLabel?: string;
};

export function ClubColorPicker({
  id,
  name,
  label,
  value,
  onChange,
  locale = "es-AR",
  optional = false,
  noneLabel = "Sin color",
  clearLabel = "Quitar",
  legacyNoteLabel = "Color personalizado previo:",
}: ClubColorPickerProps) {
  const normalized = value.trim().toUpperCase();
  const matched = findCuratedColorByHex(normalized);
  const isLegacyCustom = Boolean(normalized) && !matched;

  return (
    <div className="space-y-2.5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <Label htmlFor={id}>{label}</Label>
        <div className="flex items-center gap-2 text-xs text-muted-foreground">
          {matched ? (
            <span className="font-medium text-foreground">
              {matched.names[locale]}
            </span>
          ) : isLegacyCustom ? (
            <span className="font-mono">{normalized}</span>
          ) : (
            <span>{noneLabel}</span>
          )}
          {optional && normalized && (
            <Button
              type="button"
              variant="ghost"
              size="xs"
              onClick={() => onChange("")}
              aria-label={clearLabel}
              className="h-6 px-2 text-xs"
            >
              <RotateCcw className="size-3" />
              {clearLabel}
            </Button>
          )}
        </div>
      </div>

      <input id={id} type="hidden" name={name} value={value} />

      <div
        className="grid grid-cols-5 gap-2 sm:grid-cols-10"
        role="radiogroup"
        aria-label={label}
      >
        {CURATED_CLUB_COLORS.map((color) => {
          const isSelected = normalized === color.hex.toUpperCase();
          const dark = isDarkHexColor(color.hex);
          const colorName = color.names[locale];

          return (
            <button
              key={color.id}
              type="button"
              role="radio"
              aria-checked={isSelected}
              aria-label={colorName}
              title={`${colorName} (${color.hex})`}
              onClick={() => onChange(color.hex)}
              className={cn(
                "group relative flex h-10 w-full items-center justify-center rounded-xl border transition-transform hover:scale-105 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2",
                color.hex === "#FFFFFF"
                  ? "border-slate-300 dark:border-slate-500"
                  : "border-black/15 dark:border-white/15",
                isSelected &&
                  "ring-2 ring-primary ring-offset-2 ring-offset-background"
              )}
              style={{ backgroundColor: color.hex }}
            >
              {isSelected && (
                <Check
                  className={cn(
                    "size-4 stroke-[2.75]",
                    dark ? "text-white" : "text-slate-900"
                  )}
                  aria-hidden="true"
                />
              )}
            </button>
          );
        })}
      </div>

      {isLegacyCustom && (
        <div className="flex items-center gap-2 rounded-lg border border-border bg-muted/40 px-3 py-1.5 text-xs text-muted-foreground">
          <span
            className="inline-block size-3.5 shrink-0 rounded-full border border-black/20"
            style={{ backgroundColor: value }}
            aria-hidden="true"
          />
          <span>
            {legacyNoteLabel}{" "}
            <strong className="font-mono text-foreground">{normalized}</strong>
          </span>
        </div>
      )}
    </div>
  );
}
