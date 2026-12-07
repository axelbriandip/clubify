import { cn } from "@/lib/utils";

export function ClubifyLogo({
  variant = "color",
  layout = "full",
  className,
}: {
  variant?: "color" | "white";
  layout?: "full" | "isotype";
  className?: string;
}) {
  const src =
    layout === "isotype"
      ? variant === "white"
        ? "/brand/iso-white.svg"
        : "/brand/iso-color.svg"
      : variant === "white"
        ? "/brand/logo-white.svg"
        : "/brand/logo-color.svg";

  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={src}
      alt="Clubify"
      width={layout === "isotype" ? 268 : 1000}
      height={275}
      className={cn(
        "block shrink-0 object-contain select-none",
        layout === "isotype" ? "h-8 w-auto" : "h-8 w-auto",
        className
      )}
    />
  );
}
