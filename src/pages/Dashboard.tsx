import { GradeSeal } from "@/components/cumlaude/GradeSeal";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useAuth } from "@/hooks/use-auth";
import {
  formatCount,
  formatDate,
  gradeAccent,
  normalizeLogin,
  timeAgo,
} from "@/lib/report";
import { api } from "@/convex/_generated/api";
import type { Id } from "@/convex/_generated/dataModel";
import type { Report } from "@/convex/github";
import { useAction, useMutation, useQuery } from "convex/react";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowUpRight,
  Bookmark,
  BookmarkCheck,
  Briefcase,
  CalendarDays,
  Check,
  GitFork,
  Github,
  Globe,
  Link2,
  Loader2,
  LogOut,
  MapPin,
  Pencil,
  RefreshCw,
  Search,
  Star,
  Trash2,
  Users,
} from "lucide-react";
import { useEffect, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router";
import { toast } from "sonner";
import logo from "@/assets/logo.svg";

const SUGGESTIONS = [
  "torvalds",
  "gaearon",
  "sindresorhus",
  "cassidoo",
  "yyx990803",
];

const LANGUAGE_COLORS: Record<string, string> = {
  TypeScript: "#3178c6",
  JavaScript: "#b8860b",
  Python: "#3b6f8f",
  Go: "#3f8fb0",
  Rust: "#a4552f",
  Java: "#8a5a2b",
  "C++": "#2f5d8a",
  C: "#5b6670",
  Ruby: "#8f2f3f",
  Shell: "#4d6b3f",
  HTML: "#b4552f",
  CSS: "#5a4b8a",
  Swift: "#b4602f",
  Kotlin: "#6a4b9a",
  Dart: "#2f7a8a",
  "Jupyter Notebook": "#b46a2f",
};

function languageColor(name: string | null | undefined) {
  if (!name) return "var(--muted-foreground)";
  return LANGUAGE_COLORS[name] ?? "var(--gold)";
}

type DeskStatus = "idle" | "loading" | "ready" | "error";

function DeskSearch({
  compact = false,
  value,
  onChange,
  onSubmit,
}: {
  compact?: boolean;
  value: string;
  onChange: (value: string) => void;
  onSubmit: (event: React.FormEvent<HTMLFormElement>) => void;
}) {
  return (
    <form
      onSubmit={onSubmit}
      className={`flex w-full items-center gap-1.5 rounded-lg border border-border bg-card p-1 ${
        compact ? "max-w-sm" : ""
      }`}
    >
      <Search className="ml-2 size-4 shrink-0 text-muted-foreground" />
      <label htmlFor={compact ? "desk-search" : "desk-search-mobile"} className="sr-only">
        GitHub username
      </label>
      <Input
        id={compact ? "desk-search" : "desk-search-mobile"}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder="Grade a GitHub username"
        autoComplete="off"
        autoCapitalize="none"
        spellCheck={false}
        className="h-8 border-0 bg-transparent px-1 text-sm shadow-none focus-visible:ring-0"
      />
      <Button type="submit" size="sm" className="h-8 shrink-0">
        Grade
      </Button>
    </form>
  );
}

function StatCell({
  icon: Icon,
  label,
  value,
}: {
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  value: string;
}) {
  return (
    <div className="border-border/70 px-4 py-4 first:pl-0 last:pr-0 sm:px-6 [&:not(:first-child)]:border-l">
      <div className="flex items-center gap-1.5 font-mono text-[9px] uppercase tracking-[0.18em] text-muted-foreground">
        <Icon className="size-3.5 text-gold" />
        {label}
      </div>
      <p className="mt-1.5 font-display text-3xl leading-none tabular-nums">
        {value}
      </p>
    </div>
  );
}

function EmptyDesk({
  query,
  onQueryChange,
  onSubmit,
  onPick,
}: {
  query: string;
  onQueryChange: (value: string) => void;
  onSubmit: (event: React.FormEvent<HTMLFormElement>) => void;
  onPick: (login: string) => void;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="rounded-xl border border-border bg-card px-6 py-12 shadow-[0_25px_60px_-50px_rgba(50,35,10,0.7)] sm:px-10 sm:py-16"
    >
      <div className="mx-auto max-w-xl text-center">
        <div className="mx-auto flex size-12 items-center justify-center rounded-full border border-gold/35 bg-gold-soft/40">
          <Github className="size-5 text-gold" />
        </div>
        <p className="mt-5 font-mono text-[10px] uppercase tracking-[0.24em] text-gold">
          The grading desk
        </p>
        <h1 className="mt-3 font-display text-4xl leading-[1.02] sm:text-5xl">
          Who's up for <span className="italic text-gold">review?</span>
        </h1>
        <p className="mx-auto mt-4 max-w-md text-sm leading-6 text-muted-foreground">
          Enter any public GitHub handle. Cumlaude reads the profile, scores it
          against the public rubric, and gives you a transcript you can defend.
        </p>
        <div className="mx-auto mt-7 max-w-md text-left">
          <DeskSearch value={query} onChange={onQueryChange} onSubmit={onSubmit} />
        </div>
        <div className="mt-6">
          <p className="font-mono text-[9px] uppercase tracking-[0.18em] text-muted-foreground">
            Or start with a known profile
          </p>
          <div className="mt-3 flex flex-wrap justify-center gap-2">
            {SUGGESTIONS.map((login) => (
              <button
                key={login}
                type="button"
                onClick={() => onPick(login)}
                className="rounded-full border border-border bg-background px-3 py-1.5 font-mono text-[11px] text-muted-foreground transition-colors hover:border-gold/40 hover:text-foreground"
              >
                @{login}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="mx-auto mt-12 grid max-w-2xl gap-px overflow-hidden rounded-lg border border-border bg-border sm:grid-cols-3">
        {[
          {
            title: "One score",
            copy: "0–100, four weighted lines, all points shown.",
          },
          {
            title: "One transcript",
            copy: "Languages, top repos, activity, and the reasoning.",
          },
          {
            title: "One shortlist",
            copy: "Save the names worth a second look and note why.",
          },
        ].map((item) => (
          <div key={item.title} className="bg-card px-5 py-5">
            <p className="text-sm font-semibold">{item.title}</p>
            <p className="mt-1.5 text-xs leading-5 text-muted-foreground">
              {item.copy}
            </p>
          </div>
        ))}
      </div>
    </motion.div>
  );
}

function ReportView({
  report,
  refreshing,
  isSaved,
  onRefresh,
  onSave,
  onRemove,
}: {
  report: Report;
  refreshing: boolean;
  isSaved: boolean;
  onRefresh: () => void;
  onSave: () => void;
  onRemove: () => void;
}) {
  const accent = gradeAccent(report.grade);

  return (
    <motion.article
      key={report.login}
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45 }}
      className="overflow-hidden rounded-xl border border-border bg-card shadow-[0_25px_60px_-50px_rgba(50,35,10,0.7)]"
    >
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border bg-gold-soft/20 px-5 py-3 sm:px-6">
        <p className="font-mono text-[9px] uppercase tracking-[0.2em] text-muted-foreground">
          Cumlaude report · {formatDate(new Date(report.fetchedAt).toISOString())}
        </p>
        <div className="flex items-center gap-2">
          <Button
            variant="ghost"
            size="sm"
            className="h-8 gap-1.5 px-2 text-xs"
            onClick={onRefresh}
            disabled={refreshing}
          >
            <RefreshCw
              className={`size-3.5 ${refreshing ? "animate-spin" : ""}`}
            />
            {refreshing ? "Re-reading" : "Refresh"}
          </Button>
          <Button
            size="sm"
            variant={isSaved ? "outline" : "default"}
            className="h-8 gap-1.5 text-xs"
            onClick={isSaved ? onRemove : onSave}
          >
            {isSaved ? (
              <>
                <BookmarkCheck className="size-3.5" />
                On the roll
              </>
            ) : (
              <>
                <Bookmark className="size-3.5" />
                Save profile
              </>
            )}
          </Button>
        </div>
      </div>

      <div className="p-5 sm:p-6">
        <div className="flex flex-col gap-7 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex min-w-0 items-start gap-4">
            <img
              src={report.avatarUrl}
              alt={`${report.login}'s avatar`}
              width={80}
              height={80}
              className="size-16 shrink-0 rounded-full border border-border bg-muted object-cover sm:size-20"
            />
            <div className="min-w-0">
              <h1 className="font-display text-3xl leading-tight sm:text-4xl">
                {report.name ?? report.login}
              </h1>
              <a
                href={report.githubUrl}
                target="_blank"
                rel="noreferrer"
                className="mt-1 inline-flex items-center gap-1 font-mono text-[11px] text-muted-foreground transition-colors hover:text-gold"
              >
                @{report.login}
                <ArrowUpRight className="size-3" />
              </a>
              {report.bio && (
                <p className="mt-3 max-w-md text-sm leading-6 text-muted-foreground">
                  {report.bio}
                </p>
              )}
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-4 sm:flex-col sm:items-end sm:gap-3">
            <GradeSeal score={report.score} grade={report.grade} size="lg" />
            <p className="max-w-[13rem] font-display text-sm italic leading-snug text-muted-foreground sm:text-right">
              {report.gradeNote}
            </p>
          </div>
        </div>

        <div className="mt-7 flex flex-wrap items-center gap-x-5 gap-y-2 border-y border-border/80 py-3 text-[11px] text-muted-foreground">
          {report.company && (
            <span className="flex items-center gap-1.5">
              <Briefcase className="size-3.5 text-gold" />
              {report.company}
            </span>
          )}
          {report.location && (
            <span className="flex items-center gap-1.5">
              <MapPin className="size-3.5 text-gold" />
              {report.location}
            </span>
          )}
          {report.blog && (
            <a
              href={
                report.blog.startsWith("http")
                  ? report.blog
                  : `https://${report.blog}`
              }
              target="_blank"
              rel="noreferrer"
              className="flex items-center gap-1.5 hover:text-gold"
            >
              <Globe className="size-3.5 text-gold" />
              {report.blog.replace(/^https?:\/\//, "").replace(/\/$/, "")}
            </a>
          )}
          {report.twitter && (
            <a
              href={`https://x.com/${report.twitter}`}
              target="_blank"
              rel="noreferrer"
              className="flex items-center gap-1.5 hover:text-gold"
            >
              <Link2 className="size-3.5 text-gold" />@{report.twitter}
            </a>
          )}
          <span className="flex items-center gap-1.5">
            <CalendarDays className="size-3.5 text-gold" />
            Joined {formatDate(report.createdAt)}
          </span>
        </div>

        <div className="mt-6 grid grid-cols-2 gap-y-5 sm:grid-cols-4">
          <StatCell
            icon={Star}
            label="Stars"
            value={formatCount(report.totalStars)}
          />
          <StatCell
            icon={Users}
            label="Followers"
            value={formatCount(report.followers)}
          />
          <StatCell
            icon={Github}
            label="Public repos"
            value={formatCount(report.publicRepos)}
          />
          <StatCell
            icon={CalendarDays}
            label="On GitHub"
            value={`${report.accountAgeYears}y`}
          />
        </div>

        <div className="mt-8 grid gap-8 lg:grid-cols-[1.15fr_0.85fr]">
          <section>
            <div className="flex items-baseline justify-between">
              <h2 className="font-display text-2xl">The breakdown</h2>
              <span className="font-mono text-[9px] uppercase tracking-[0.16em] text-muted-foreground">
                {report.score} / 100
              </span>
            </div>
            <div className="mt-4 space-y-5">
              {report.breakdown.map((line) => (
                <div key={line.label}>
                  <div className="flex items-baseline justify-between gap-3">
                    <p className="text-sm font-semibold">{line.label}</p>
                    <p className="font-mono text-[10px] text-muted-foreground">
                      {line.points} / {line.max}
                    </p>
                  </div>
                  <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-secondary">
                    <div
                      className={`h-full rounded-full ${accent.bar}`}
                      style={{
                        width: `${Math.min(100, (line.points / line.max) * 100)}%`,
                      }}
                    />
                  </div>
                  <p className="mt-1.5 text-[11px] text-muted-foreground">
                    {line.detail}
                  </p>
                </div>
              ))}
            </div>
          </section>

          <section>
            <div className="flex items-baseline justify-between">
              <h2 className="font-display text-2xl">Languages</h2>
              <span className="font-mono text-[9px] uppercase tracking-[0.16em] text-muted-foreground">
                {report.sampledRepos} repos read
              </span>
            </div>
            {report.languages.length > 0 ? (
              <div className="mt-4 space-y-3.5">
                {report.languages.map((language) => (
                  <div key={language.name}>
                    <div className="flex items-center justify-between gap-3 text-xs">
                      <span className="flex items-center gap-2">
                        <span
                          className="size-2 rounded-full"
                          style={{ backgroundColor: languageColor(language.name) }}
                        />
                        {language.name}
                      </span>
                      <span className="font-mono text-[10px] text-muted-foreground">
                        {language.percent}%
                      </span>
                    </div>
                    <div className="mt-1.5 h-1 overflow-hidden rounded-full bg-secondary">
                      <div
                        className="h-full rounded-full"
                        style={{
                          width: `${language.percent}%`,
                          backgroundColor: languageColor(language.name),
                        }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="mt-4 text-sm text-muted-foreground">
                No language data on the public repositories.
              </p>
            )}
            <div className="mt-5 rounded-lg border border-border/80 bg-muted/50 px-3.5 py-3">
              <p className="flex items-center gap-1.5 text-[11px] text-muted-foreground">
                <RefreshCw className="size-3 text-gold" />
                {timeAgo(report.lastPushedAt)}
              </p>
              <p className="mt-1 text-[11px] text-muted-foreground">
                {formatCount(report.totalForks)} forks earned across sampled
                repos.
              </p>
            </div>
          </section>
        </div>

        <section className="mt-9">
          <div className="flex items-baseline justify-between border-t border-border pt-6">
            <h2 className="font-display text-2xl">Selected work</h2>
            <a
              href={`${report.githubUrl}?tab=repositories`}
              target="_blank"
              rel="noreferrer"
              className="flex items-center gap-1 font-mono text-[9px] uppercase tracking-[0.14em] text-muted-foreground hover:text-gold"
            >
              All repositories
              <ArrowUpRight className="size-3" />
            </a>
          </div>
          {report.topRepos.length > 0 ? (
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              {report.topRepos.map((repo) => (
                <a
                  key={repo.name}
                  href={repo.url}
                  target="_blank"
                  rel="noreferrer"
                  className="group flex flex-col rounded-lg border border-border/80 bg-background/40 p-4 transition-colors hover:border-gold/40 hover:bg-gold-soft/20"
                >
                  <div className="flex items-start justify-between gap-3">
                    <p className="truncate font-mono text-[12px] font-medium text-foreground group-hover:text-gold">
                      {repo.name}
                    </p>
                    <ArrowUpRight className="size-3.5 shrink-0 text-muted-foreground/60 transition-colors group-hover:text-gold" />
                  </div>
                  <p className="mt-1.5 line-clamp-2 min-h-[2.4rem] text-[11.5px] leading-5 text-muted-foreground">
                    {repo.description ?? "No description provided."}
                  </p>
                  <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 text-[10px] text-muted-foreground">
                    {repo.language && (
                      <span className="flex items-center gap-1.5">
                        <span
                          className="size-2 rounded-full"
                          style={{ backgroundColor: languageColor(repo.language) }}
                        />
                        {repo.language}
                      </span>
                    )}
                    <span className="flex items-center gap-1">
                      <Star className="size-3" />
                      {formatCount(repo.stars)}
                    </span>
                    <span className="flex items-center gap-1">
                      <GitFork className="size-3" />
                      {formatCount(repo.forks)}
                    </span>
                    {repo.fork && (
                      <span className="rounded-sm border border-border px-1 py-0.5 font-mono text-[8px] uppercase tracking-[0.1em]">
                        Fork
                      </span>
                    )}
                    {repo.archived && (
                      <span className="rounded-sm border border-gold/40 px-1 py-0.5 font-mono text-[8px] uppercase tracking-[0.1em] text-gold">
                        Archived
                      </span>
                    )}
                  </div>
                </a>
              ))}
            </div>
          ) : (
            <p className="mt-4 rounded-lg border border-dashed border-border px-4 py-6 text-center text-sm text-muted-foreground">
              No public repositories were returned for this profile.
            </p>
          )}
        </section>

        <p className="mt-8 border-t border-border/80 pt-4 font-mono text-[9px] uppercase leading-4 tracking-[0.14em] text-muted-foreground/70">
          Compiled from public GitHub data · {report.sampledRepos} repositories
          sampled · Rubric v1 · Not affiliated with GitHub, Inc.
        </p>
      </div>
    </motion.article>
  );
}

function LoadingReport() {
  return (
    <div className="rounded-xl border border-border bg-card p-6">
      <div className="flex items-center justify-between">
        <div className="h-3 w-44 animate-pulse rounded bg-muted" />
        <div className="h-8 w-32 animate-pulse rounded bg-muted" />
      </div>
      <div className="mt-8 flex items-center gap-4">
        <div className="size-20 animate-pulse rounded-full bg-muted" />
        <div className="space-y-2">
          <div className="h-7 w-48 animate-pulse rounded bg-muted" />
          <div className="h-3 w-28 animate-pulse rounded bg-muted" />
        </div>
        <div className="ml-auto size-32 animate-pulse rounded-full bg-muted" />
      </div>
      <div className="mt-8 h-20 animate-pulse rounded bg-muted" />
      <div className="mt-7 grid gap-6 sm:grid-cols-2">
        <div className="h-40 animate-pulse rounded bg-muted" />
        <div className="h-40 animate-pulse rounded bg-muted" />
      </div>
      <p className="mt-6 flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.18em] text-muted-foreground">
        <Loader2 className="size-3.5 animate-spin text-gold" />
        Reading the public record…
      </p>
    </div>
  );
}

function ErrorReport({
  message,
  onRetry,
}: {
  message: string;
  onRetry: () => void;
}) {
  return (
    <div className="rounded-xl border border-border bg-card px-6 py-12 text-center">
      <div className="mx-auto flex size-11 items-center justify-center rounded-full border border-gold/30 bg-gold-soft/30">
        <Search className="size-5 text-gold" />
      </div>
      <h2 className="mt-4 font-display text-3xl">No transcript today</h2>
      <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-muted-foreground">
        {message}
      </p>
      <Button onClick={onRetry} className="mt-6 gap-2">
        <RefreshCw className="size-4" />
        Try again
      </Button>
    </div>
  );
}

export default function Dashboard() {
  const { user, signOut } = useAuth();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const activeLogin = normalizeLogin(searchParams.get("u") ?? "");
  const [query, setQuery] = useState(activeLogin);
  const [report, setReport] = useState<Report | null>(null);
  const [status, setStatus] = useState<DeskStatus>("idle");
  const [error, setError] = useState<string | null>(null);
  const [editingId, setEditingId] = useState<Id<"honors"> | null>(null);
  const [refreshing, setRefreshing] = useState(false);
  const [noteDraft, setNoteDraft] = useState("");

  const lookup = useAction(api.github.lookup);
  const honors = useQuery(api.github.listHonors);
  const saveHonor = useMutation(api.github.saveHonor);
  const removeHonor = useMutation(api.github.removeHonor);
  const setHonorNote = useMutation(api.github.setHonorNote);

  useEffect(() => {
    setQuery(activeLogin);
  }, [activeLogin]);

  useEffect(() => {
    if (!activeLogin) {
      setReport(null);
      setStatus("idle");
      setError(null);
      return;
    }

    let cancelled = false;
    setStatus("loading");
    setError(null);

    lookup({ login: activeLogin })
      .then((result) => {
        if (cancelled) return;
        if (result.ok) {
          setReport(result.report);
          setStatus("ready");
        } else {
          setReport(null);
          setError(result.message);
          setStatus("error");
        }
      })
      .catch((cause: unknown) => {
        if (cancelled) return;
        setReport(null);
        setError(
          cause instanceof Error
            ? cause.message
            : "Could not read that profile. Please try again.",
        );
        setStatus("error");
      });

    return () => {
      cancelled = true;
    };
  }, [activeLogin, lookup]);

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const login = normalizeLogin(query);
    if (!login) return;
    if (login === activeLogin) {
      void handleRefresh();
      return;
    }
    setSearchParams({ u: login });
  };

  const handlePick = (login: string) => {
    setQuery(login);
    setSearchParams({ u: login });
  };

  const handleRefresh = async () => {
    if (!activeLogin) return;
    setRefreshing(true);
    setError(null);
    try {
      const result = await lookup({ login: activeLogin, refresh: true });
      if (result.ok) {
        setReport(result.report);
        setStatus("ready");
        toast.success(`Re-read @${result.report.login}`);
      } else {
        setError(result.message);
        if (!report) setStatus("error");
        toast.error(result.message);
      }
    } catch (cause) {
      const message =
        cause instanceof Error
          ? cause.message
          : "Could not read that profile. Please try again.";
      setError(message);
      if (!report) setStatus("error");
      toast.error(message);
    } finally {
      setRefreshing(false);
    }
  };

  const savedHonor = report
    ? honors?.find((honor) => honor.login === report.login.toLowerCase())
    : undefined;

  const handleSave = async () => {
    if (!report) return;
    try {
      await saveHonor({
        login: report.login,
        name: report.name ?? undefined,
        avatarUrl: report.avatarUrl,
        score: report.score,
        grade: report.grade,
        followers: report.followers,
        stars: report.totalStars,
        topLanguage: report.languages[0]?.name,
      });
      toast.success(`@${report.login} added to your honors roll`);
    } catch (cause) {
      toast.error(
        cause instanceof Error
          ? cause.message
          : "Could not save that profile.",
      );
    }
  };

  const handleRemoveSaved = async () => {
    if (!savedHonor) return;
    try {
      await removeHonor({ honorId: savedHonor._id });
      toast.success(`@${savedHonor.login} removed from the roll`);
    } catch (cause) {
      toast.error(
        cause instanceof Error ? cause.message : "Could not remove that entry.",
      );
    }
  };

  const handleRemove = async (honorId: Id<"honors">, login: string) => {
    try {
      await removeHonor({ honorId });
      toast.success(`@${login} removed from the roll`);
    } catch (cause) {
      toast.error(
        cause instanceof Error ? cause.message : "Could not remove that entry.",
      );
    }
  };

  const startEditingNote = (honorId: Id<"honors">, note?: string) => {
    setEditingId(honorId);
    setNoteDraft(note ?? "");
  };

  const handleSaveNote = async (honorId: Id<"honors">) => {
    try {
      await setHonorNote({ honorId, note: noteDraft });
      setEditingId(null);
      setNoteDraft("");
      toast.success("Note saved");
    } catch (cause) {
      toast.error(cause instanceof Error ? cause.message : "Could not save note.");
    }
  };

  const handleSignOut = async () => {
    await signOut();
    navigate("/");
  };

  const initials = (user?.name ?? user?.email ?? "C")
    .split(/[\s@.]+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join("");

  return (
    <div className="grain min-h-screen">
      <header className="sticky top-0 z-40 border-b border-border/70 bg-paper/85 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-7xl items-center gap-4 px-4 sm:px-6">
          <Link to="/" className="flex shrink-0 items-center gap-2.5">
            <img
              src={logo}
              alt=""
              width={32}
              height={32}
              className="size-8 rounded-lg"
            />
            <span className="font-display text-xl leading-none">
              Cumlaude<span className="text-gold">.</span>
            </span>
          </Link>

          <div className="mx-auto hidden w-full max-w-sm md:block">
            <DeskSearch
              compact
              value={query}
              onChange={setQuery}
              onSubmit={handleSubmit}
            />
          </div>

          <div className="ml-auto flex items-center gap-2 md:ml-0">
            <Button
              variant="ghost"
              size="sm"
              className="hidden sm:inline-flex"
              asChild
            >
              <Link to="/">The rubric</Link>
            </Button>
            <div className="hidden items-center gap-2 border-l border-border/80 pl-3 sm:flex">
              <div className="flex size-8 items-center justify-center rounded-full border border-gold/30 bg-gold-soft/40 font-mono text-[10px] text-gold">
                {initials || "C"}
              </div>
              <span className="max-w-[9rem] truncate text-xs text-muted-foreground">
                {user?.name ?? user?.email ?? "Guest reviewer"}
              </span>
            </div>
            <Button
              variant="ghost"
              size="icon"
              className="size-8 text-muted-foreground"
              onClick={handleSignOut}
              aria-label="Sign out"
            >
              <LogOut className="size-4" />
            </Button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6 sm:py-8">
        <div className="mb-5 md:hidden">
          <DeskSearch
            value={query}
            onChange={setQuery}
            onSubmit={handleSubmit}
          />
        </div>

        <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_21rem]">
          <section>
            <AnimatePresence mode="wait">
              {status === "idle" && (
                <EmptyDesk
                  key="empty"
                  query={query}
                  onQueryChange={setQuery}
                  onSubmit={handleSubmit}
                  onPick={handlePick}
                />
              )}
              {status === "loading" && <LoadingReport key="loading" />}
              {status === "error" && (
                <ErrorReport
                  key="error"
                  message={error ?? "Something went wrong reading that profile."}
                  onRetry={() => void handleRefresh()}
                />
              )}
              {status === "ready" && report && (
                <ReportView
                  key={report.login}
                  report={report}
                  refreshing={refreshing}
                  isSaved={Boolean(savedHonor)}
                  onRefresh={() => void handleRefresh()}
                  onSave={() => void handleSave()}
                  onRemove={() => void handleRemoveSaved()}
                />
              )}
            </AnimatePresence>
          </section>

          <aside className="lg:sticky lg:top-20">
            <div className="overflow-hidden rounded-xl border border-border bg-card">
              <div className="flex items-center justify-between border-b border-border bg-gold-soft/20 px-4 py-3.5">
                <div className="flex items-center gap-2">
                  <Bookmark className="size-4 text-gold" />
                  <h2 className="text-sm font-semibold">Honors roll</h2>
                </div>
                <span className="font-mono text-[10px] text-muted-foreground">
                  {honors?.length ?? 0}
                </span>
              </div>

              {honors === undefined ? (
                <div className="space-y-3 p-4">
                  {[0, 1].map((index) => (
                    <div
                      key={index}
                      className="h-20 animate-pulse rounded-lg bg-muted"
                    />
                  ))}
                </div>
              ) : honors.length === 0 ? (
                <div className="px-4 py-8 text-center">
                  <p className="font-display text-xl">Nothing on the roll yet.</p>
                  <p className="mx-auto mt-2 max-w-[15rem] text-xs leading-5 text-muted-foreground">
                    Grade a profile, hit save, and it will wait here with any
                    note you add.
                  </p>
                </div>
              ) : (
                <ul className="max-h-[calc(100vh-14rem)] divide-y divide-border/70 overflow-y-auto">
                  {honors.map((honor) => {
                    const active = honor.login === activeLogin;
                    const editing = editingId === honor._id;
                    return (
                      <li
                        key={honor._id}
                        className={`px-4 py-3.5 transition-colors ${
                          active ? "bg-gold-soft/25" : ""
                        }`}
                      >
                        <button
                          type="button"
                          onClick={() => handlePick(honor.login)}
                          className="flex w-full items-start gap-2.5 text-left"
                        >
                          {honor.avatarUrl ? (
                            <img
                              src={honor.avatarUrl}
                              alt=""
                              width={36}
                              height={36}
                              className="size-9 shrink-0 rounded-full border border-border object-cover"
                            />
                          ) : (
                            <div className="flex size-9 shrink-0 items-center justify-center rounded-full border border-gold/25 bg-gold-soft/40 font-display text-base text-gold">
                              {honor.login[0]?.toUpperCase()}
                            </div>
                          )}
                          <div className="min-w-0 flex-1">
                            <div className="flex items-baseline justify-between gap-2">
                              <p className="truncate text-[13px] font-semibold">
                                {honor.name ?? `@${honor.login}`}
                              </p>
                              <span className="shrink-0 font-mono text-[10px] text-gold">
                                {honor.score}
                              </span>
                            </div>
                            <p className="mt-0.5 truncate font-mono text-[9px] uppercase tracking-[0.12em] text-muted-foreground">
                              @{honor.login} · {honor.grade}
                            </p>
                            {honor.note && !editing && (
                              <p className="mt-1.5 line-clamp-2 text-[11px] leading-4 text-muted-foreground">
                                {honor.note}
                              </p>
                            )}
                          </div>
                        </button>

                        {editing ? (
                          <div className="mt-2.5">
                            <Textarea
                              value={noteDraft}
                              onChange={(event) =>
                                setNoteDraft(event.target.value.slice(0, 280))
                              }
                              placeholder="Why is this profile worth a second look?"
                              rows={3}
                              className="min-h-16 bg-background text-xs"
                            />
                            <div className="mt-2 flex items-center justify-between">
                              <span className="font-mono text-[9px] text-muted-foreground">
                                {noteDraft.length}/280
                              </span>
                              <div className="flex gap-1.5">
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  className="h-7 px-2 text-xs"
                                  onClick={() => setEditingId(null)}
                                >
                                  Cancel
                                </Button>
                                <Button
                                  size="sm"
                                  className="h-7 px-2 text-xs"
                                  onClick={() => void handleSaveNote(honor._id)}
                                >
                                  <Check className="size-3" />
                                  Save note
                                </Button>
                              </div>
                            </div>
                          </div>
                        ) : (
                          <div className="mt-2 flex items-center justify-end gap-1">
                            <Button
                              variant="ghost"
                              size="sm"
                              className="h-7 gap-1 px-2 text-[10px] text-muted-foreground hover:text-foreground"
                              onClick={() =>
                                startEditingNote(honor._id, honor.note)
                              }
                            >
                              <Pencil className="size-3" />
                              {honor.note ? "Edit note" : "Add note"}
                            </Button>
                            <Button
                              variant="ghost"
                              size="sm"
                              className="h-7 px-2 text-muted-foreground hover:text-destructive"
                              aria-label={`Remove ${honor.login}`}
                              onClick={() => void handleRemove(honor._id, honor.login)}
                            >
                              <Trash2 className="size-3" />
                            </Button>
                          </div>
                        )}
                      </li>
                    );
                  })}
                </ul>
              )}
              <div className="border-t border-border/80 bg-muted/40 px-4 py-2.5">
                <p className="font-mono text-[9px] uppercase leading-4 tracking-[0.14em] text-muted-foreground">
                  Private to your account · Notes stay here
                </p>
              </div>
            </div>

            <div className="mt-4 rounded-lg border border-dashed border-gold/30 bg-gold-soft/15 px-4 py-3">
              <p className="flex items-start gap-2 text-[11px] leading-5 text-muted-foreground">
                <Github className="mt-0.5 size-3.5 shrink-0 text-gold" />
                Scores use public GitHub data and the published rubric. A low
                grade is a starting point, not a hiring decision.
              </p>
            </div>
          </aside>
        </div>
      </main>
    </div>
  );
}
