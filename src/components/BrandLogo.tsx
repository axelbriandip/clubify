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
  const src =
    layout === "isotype"
      ? variant === "white"
        ? "/brand/iso-white.svg"
        : "/brand/iso-color.svg"
      : layout === "stacked"
        ? variant === "white"
          ? "/brand/logo-full-white.svg"
          : "/brand/logo-full-color.svg"
        : variant === "white"
          ? "/brand/logo-white.svg"
          : "/brand/logo-color.svg";

  const width =
    layout === "isotype" ? 239 : layout === "stacked" ? 500 : 800;
  const height = layout === "stacked" ? 290 : 275;

  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={src}
      alt="Grex Club"
      width={width}
      height={height}
      className={cn(
        "block shrink-0 object-contain select-none",
        layout === "stacked" ? "h-16 w-auto" : "h-8 w-auto",
        className
      )}
    />
  );
}
