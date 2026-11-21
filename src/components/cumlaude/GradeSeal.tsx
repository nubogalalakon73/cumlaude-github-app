import { cn } from "@/lib/utils";

const sizes = {
  sm: {
    box: "size-16",
    label: "text-[6px] tracking-[0.26em]",
    score: "text-xl",
    grade: "text-[6px] max-w-[72%]",
  },
  md: {
    box: "size-24 sm:size-28",
    label: "text-[8px] tracking-[0.3em]",
    score: "text-4xl sm:text-5xl",
    grade: "text-[8px] max-w-[74%]",
  },
  lg: {
    box: "size-36 sm:size-44",
    label: "text-[9px] tracking-[0.32em]",
    score: "text-6xl sm:text-7xl",
    grade: "text-[9px] max-w-[72%]",
  },
} as const;

export function GradeSeal({
  score,
  grade,
  size = "md",
  className,
}: {
  score: number;
  grade: string;
  size?: keyof typeof sizes;
  className?: string;
}) {
  const scale = sizes[size];
  return (
    <div
      className={cn(
        "seal-ring relative flex shrink-0 flex-col items-center justify-center rounded-full bg-card text-center",
        scale.box,
        className,
      )}
    >
      <span
        className={cn(
          "font-mono uppercase text-gold/90",
          scale.label,
        )}
      >
        Score
      </span>
      <span
        className={cn(
          "font-display leading-[0.9] tabular-nums text-foreground",
          scale.score,
        )}
      >
        {score}
      </span>
      <span
        className={cn(
          "mt-1 font-mono uppercase leading-tight tracking-[0.15em] text-muted-foreground",
          scale.grade,
        )}
      >
        {grade}
      </span>
    </div>
  );
}
