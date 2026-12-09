import { cn } from "@/lib/utils";

export function BrandLogo({
  variant = "color",
  layout = "full",
  className,
}: {
  variant?: "color" | "white";
  layout?: "full" | "isotype" | "stacked";
  className?: string;
}) {
  const isStacked = layout === "stacked";
  const src = isStacked
    ? variant === "white"
      ? "/brand/grex-club/con-tagline/svg/gclub-ct-white.svg"
      : "/brand/grex-club/con-tagline/svg/gclub-ct-full.svg"
    : variant === "white"
      ? "/brand/grex-club/sin-tagline/svg/gclub-st-white.svg"
      : "/brand/grex-club/sin-tagline/svg/gclub-st-full.svg";

  const width = 500;
  const height = isStacked ? 104 : 62;

  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={src}
      alt="GREX:Club"
      width={width}
      height={height}
      className={cn(
        "block shrink-0 object-contain select-none",
        isStacked ? "h-12 w-auto" : "h-6 w-auto",
        className
      )}
    />
  );
}
