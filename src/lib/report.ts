export function formatCount(value: number) {
  return new Intl.NumberFormat("en-US", {
    notation: value >= 10_000 ? "compact" : "standard",
    maximumFractionDigits: 1,
  }).format(value);
}

export function formatDate(iso: string | null | undefined) {
  if (!iso) return "—";
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "—";
  return date.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

export function timeAgo(iso: string | null | undefined) {
  if (!iso) return "No public activity";
  const date = new Date(iso).getTime();
  if (Number.isNaN(date)) return "No public activity";
  const days = Math.floor((Date.now() - date) / (1000 * 60 * 60 * 24));
  if (days <= 0) return "Active today";
  if (days === 1) return "Active yesterday";
  if (days < 30) return `Active ${days}d ago`;
  if (days < 365) return `Active ${Math.floor(days / 30)}mo ago`;
  const years = Math.floor(days / 365);
  return `Active ${years}y ago`;
}

export function gradeAccent(grade: string) {
  switch (grade) {
    case "Summa Cum Laude":
      return {
        badge: "border-gold/45 bg-gold-soft/60 text-gold",
        bar: "bg-gold",
      };
    case "Magna Cum Laude":
      return {
        badge: "border-gold/35 bg-gold-soft/40 text-gold",
        bar: "bg-gold/80",
      };
    case "Cum Laude":
      return {
        badge: "border-border bg-secondary text-foreground/75",
        bar: "bg-foreground/55",
      };
    default:
      return {
        badge: "border-border bg-muted text-muted-foreground",
        bar: "bg-muted-foreground/50",
      };
  }
}

export function normalizeLogin(value: string) {
  return value.trim().replace(/^@+/, "").toLowerCase();
}
