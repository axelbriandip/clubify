import { splitParagraphs } from "@/lib/public-helpers";
import { cn } from "@/lib/utils";

type SafeParagraphsProps = {
  text: string | null | undefined;
  className?: string;
  paragraphClassName?: string;
};

export function SafeParagraphs({
  text,
  className,
  paragraphClassName,
}: SafeParagraphsProps) {
  const paragraphs = splitParagraphs(text);
  if (paragraphs.length === 0) return null;

  return (
    <div className={cn("space-y-4", className)}>
      {paragraphs.map((p, index) => (
        <p key={index} className={paragraphClassName}>
          {p}
        </p>
      ))}
    </div>
  );
}
