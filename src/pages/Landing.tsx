import { GradeSeal } from "@/components/cumlaude/GradeSeal";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useAuth } from "@/hooks/use-auth";
import { normalizeLogin } from "@/lib/report";
import { motion } from "framer-motion";
import {
  ArrowRight,
  ArrowUpRight,
  Bookmark,
  Check,
  GitFork,
  Github,
  Search,
  ShieldCheck,
  Star,
  Users,
} from "lucide-react";
import { useState } from "react";
import { Link, useNavigate } from "react-router";
import logo from "@/assets/logo.svg";

const fadeUp = {
  initial: { opacity: 0, y: 18 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: "-80px" },
  transition: { duration: 0.6, ease: "easeOut" as const },
};

const rubric = [
  {
    label: "Craft",
    weight: 40,
    description:
      "Stars earned across up to 100 recently pushed public repos, scored on a log scale so one viral repo doesn't write the whole story.",
  },
  {
    label: "Reach",
    weight: 25,
    description:
      "Followers earned, hard-capped at the top. Distribution is a signal, not a substitute for the work.",
  },
  {
    label: "Output",
    weight: 20,
    description:
      "Public repositories, log-scaled. Consistency counts, but shipping forty unfinished forks isn't a flex.",
  },
  {
    label: "Momentum",
    weight: 15,
    description:
      "How recently the profile pushed in public, graded over an 18-month window. A quiet archive still reads as quiet.",
  },
];

const grades = [
  { range: "85–100", title: "Summa Cum Laude" },
  { range: "70–84", title: "Magna Cum Laude" },
  { range: "55–69", title: "Cum Laude" },
  { range: "35–54", title: "Honorable Mention" },
  { range: "0–34", title: "In Progress" },
];

const principles = [
  {
    icon: Github,
    title: "Public data only",
    copy: "No GitHub login, no OAuth scopes, no private repos.",
  },
  {
    icon: FileIcon,
    title: "The rubric is open",
    copy: "Four lines, fixed weights, and the math in plain sight.",
  },
  {
    icon: ShieldCheck,
    title: "Scores with receipts",
    copy: "Every grade shows what moved it and what held it back.",
  },
  {
    icon: Bookmark,
    title: "A shortlist, not a feed",
    copy: "Save the profiles that matter and write down why.",
  },
];

function FileIcon(props: React.ComponentProps<"svg">) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      {...props}
    >
      <path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z" />
      <path d="M14 2v4a2 2 0 0 0 2 2h4" />
      <path d="M9 13h6" />
      <path d="M9 17h4" />
    </svg>
  );
}

function Wordmark({ className = "" }: { className?: string }) {
  return (
    <Link
      to="/"
      className={`group flex items-center gap-2.5 ${className}`}
      aria-label="Cumlaude home"
    >
      <img
        src={logo}
        alt=""
        width={36}
        height={36}
        className="size-9 rounded-[10px] ring-1 ring-ink/10"
      />
      <span className="font-display text-2xl leading-none tracking-tight text-foreground">
        Cumlaude<span className="text-gold">.</span>
      </span>
    </Link>
  );
}

function GradeForm({
  size = "default",
  autoFocus = false,
}: {
  size?: "default" | "large";
  autoFocus?: boolean;
}) {
  const [query, setQuery] = useState("");
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const login = normalizeLogin(query);
    if (!login) return;
    const target = `/dashboard?u=${encodeURIComponent(login)}`;
    navigate(
      isAuthenticated
        ? target
        : `/auth?returnTo=${encodeURIComponent(target)}`,
    );
  };

  return (
    <form
      onSubmit={handleSubmit}
      className={`flex w-full items-center gap-1.5 rounded-xl border border-border bg-card p-1.5 shadow-[0_14px_40px_-30px_rgba(58,42,18,0.75)] ${
        size === "large" ? "sm:p-2" : ""
      }`}
    >
      <Search className="ml-2.5 size-4 shrink-0 text-muted-foreground" />
      <label htmlFor="github-handle" className="sr-only">
        GitHub username
      </label>
      <Input
        id="github-handle"
        name="handle"
        value={query}
        onChange={(event) => setQuery(event.target.value)}
        placeholder="GitHub username"
        autoComplete="off"
        autoCapitalize="none"
        spellCheck={false}
        autoFocus={autoFocus}
        className={`border-0 bg-transparent px-1 shadow-none focus-visible:ring-0 ${
          size === "large" ? "h-11 text-base" : "h-9"
        }`}
      />
      <Button
        type="submit"
        className={`shrink-0 gap-2 ${
          size === "large" ? "h-11 px-5" : "h-9"
        }`}
      >
        Grade
        <ArrowRight className="size-4" />
      </Button>
    </form>
  );
}

function NavActions() {
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();

  return (
    <div className="flex items-center gap-2">
      {isAuthenticated ? (
        <Button variant="ghost" size="sm" asChild>
          <Link to="/dashboard">Open desk</Link>
        </Button>
      ) : (
        <Button variant="ghost" size="sm" asChild className="hidden sm:inline-flex">
          <Link to="/auth?returnTo=/dashboard">Sign in</Link>
        </Button>
      )}
      <Button
        size="sm"
        className="gap-1.5"
        onClick={() =>
          navigate(
            isAuthenticated
              ? "/dashboard"
              : "/auth?returnTo=/dashboard",
          )
        }
      >
        Grade a profile
        <ArrowUpRight className="size-4" />
      </Button>
    </div>
  );
}

function SpecimenReport() {
  return (
    <div className="relative mx-auto w-full max-w-md">
      <div className="absolute inset-0 -translate-x-3 translate-y-3 rotate-[-2deg] rounded-lg border border-gold/25 bg-gold-soft/30" />
      <motion.div
        initial={{ opacity: 0, y: 24, rotate: 1.5 }}
        animate={{ opacity: 1, y: 0, rotate: 0 }}
        transition={{ duration: 0.7, delay: 0.15, ease: "easeOut" }}
        className="paper-lines relative rounded-lg border border-border bg-card p-6 shadow-[0_30px_70px_-40px_rgba(45,32,10,0.6)] sm:p-7"
      >
        <div className="flex items-start justify-between">
          <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-muted-foreground">
            Report № 0042 · GitHub
          </p>
          <span className="-rotate-3 rounded-sm border border-gold/50 px-1.5 py-0.5 font-mono text-[8px] uppercase tracking-[0.24em] text-gold">
            Specimen
          </span>
        </div>

        <div className="mt-6 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <div className="flex size-14 items-center justify-center rounded-full border border-gold/30 bg-gold-soft/50 font-display text-2xl text-gold">
              J
            </div>
            <div>
              <p className="font-display text-2xl leading-none">Jules Okafor</p>
              <p className="mt-1.5 font-mono text-[10px] uppercase tracking-[0.14em] text-muted-foreground">
                @jules · Independent
              </p>
            </div>
          </div>
          <GradeSeal score={92} grade="Summa Cum Laude" size="sm" />
        </div>

        <div className="mt-6 grid grid-cols-4 gap-2 border-y border-border/80 py-3.5 text-center">
          {[
            { label: "Stars", value: "8.4k" },
            { label: "Followers", value: "3.1k" },
            { label: "Repos", value: "42" },
            { label: "Since", value: "2015" },
          ].map((stat) => (
            <div key={stat.label}>
              <p className="font-mono text-[8px] uppercase tracking-[0.18em] text-muted-foreground">
                {stat.label}
              </p>
              <p className="mt-1 font-display text-xl leading-none">
                {stat.value}
              </p>
            </div>
          ))}
        </div>

        <div className="mt-5 space-y-3.5">
          {[
            { label: "Craft", value: 38, max: 40 },
            { label: "Reach", value: 22, max: 25 },
            { label: "Output", value: 18, max: 20 },
            { label: "Momentum", value: 14, max: 15 },
          ].map((line) => (
            <div key={line.label} className="flex items-center gap-3">
              <span className="w-20 shrink-0 font-mono text-[9px] uppercase tracking-[0.16em] text-muted-foreground">
                {line.label}
              </span>
              <div className="h-1 flex-1 overflow-hidden rounded-full bg-secondary">
                <div
                  className="h-full rounded-full bg-gold"
                  style={{ width: `${(line.value / line.max) * 100}%` }}
                />
              </div>
              <span className="w-9 shrink-0 text-right font-mono text-[9px] text-foreground/70">
                {line.value}/{line.max}
              </span>
            </div>
          ))}
        </div>

        <div className="mt-6 flex items-end justify-between gap-4 border-t border-border/80 pt-4">
          <div>
            <p className="font-mono text-[8px] uppercase tracking-[0.22em] text-muted-foreground">
              Recommendation
            </p>
            <p className="mt-1 max-w-[15rem] font-display text-base italic leading-snug text-foreground/80">
              “Strong craft and clear reach. Worth a serious conversation.”
            </p>
          </div>
          <div className="flex size-10 shrink-0 items-center justify-center rounded-full border border-gold/40">
            <Check className="size-4 text-gold" strokeWidth={1.5} />
          </div>
        </div>
      </motion.div>
      <p className="mt-4 text-center font-mono text-[9px] uppercase tracking-[0.2em] text-muted-foreground/70">
        Illustrative specimen · not a real profile
      </p>
    </div>
  );
}

export default function Landing() {
  const { isAuthenticated } = useAuth();

  return (
    <div className="grain min-h-screen">
      <header className="sticky top-0 z-40 border-b border-border/70 bg-paper/85 backdrop-blur-md">
        <div className="mx-auto flex h-[4.5rem] max-w-6xl items-center justify-between gap-4 px-5 sm:px-6">
          <Wordmark />
          <nav className="hidden items-center gap-8 text-sm text-muted-foreground md:flex">
            <a href="#rubric" className="transition-colors hover:text-foreground">
              The rubric
            </a>
            <a href="#method" className="transition-colors hover:text-foreground">
              Method
            </a>
            <a href="#honors" className="transition-colors hover:text-foreground">
              Honors roll
            </a>
          </nav>
          <NavActions />
        </div>
      </header>

      <main>
        {/* Hero */}
        <section className="relative overflow-hidden">
          <div className="mx-auto grid max-w-6xl items-center gap-14 px-5 py-16 sm:px-6 sm:py-20 lg:grid-cols-[1.02fr_0.98fr] lg:gap-12 lg:py-24">
            <div>
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5 }}
                className="flex items-center gap-3 font-mono text-[10px] uppercase tracking-[0.26em] text-gold sm:text-[11px]"
              >
                <span className="h-px w-8 bg-gold/60" />
                GitHub profile review · Est. 2026
              </motion.div>

              <motion.h1
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.65, delay: 0.05 }}
                className="mt-6 font-display text-[3.4rem] leading-[0.92] tracking-[-0.02em] text-foreground sm:text-7xl lg:text-[5.1rem]"
              >
                Not every GitHub
                <br />
                deserves{" "}
                <span className="italic text-gold">honors.</span>
              </motion.h1>

              <motion.p
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.65, delay: 0.12 }}
                className="mt-6 max-w-lg text-[15px] leading-7 text-muted-foreground sm:text-base"
              >
                Cumlaude reads a public GitHub profile — stars, reach, output,
                momentum — and hands down a grade with the reasoning written
                out. No GitHub login. No vibes-based hiring.
              </motion.p>

              <motion.div
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.65, delay: 0.19 }}
                className="mt-8 max-w-lg"
              >
                <GradeForm size="large" />
                <p className="mt-3 font-mono text-[9px] uppercase tracking-[0.18em] text-muted-foreground/80">
                  Public data only · 15-minute cache · Free to grade
                </p>
              </motion.div>

              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.35 }}
                className="mt-10 flex flex-wrap items-center gap-x-6 gap-y-3 text-xs text-muted-foreground"
              >
                <span className="flex items-center gap-2">
                  <ShieldCheck className="size-4 text-gold" />
                  60 requests/hour, no key needed
                </span>
                <span className="hidden h-3 w-px bg-border sm:block" />
                <span className="flex items-center gap-2">
                  <Users className="size-4 text-gold" />
                  Built for reviewers
                </span>
              </motion.div>
            </div>

            <SpecimenReport />
          </div>
        </section>

        {/* Principles band */}
        <section className="border-y border-border/80 bg-card/45">
          <div className="mx-auto grid max-w-6xl gap-px px-5 py-2 sm:grid-cols-2 sm:px-6 lg:grid-cols-4">
            {principles.map((principle) => (
              <div
                key={principle.title}
                className="flex items-start gap-3 border-b border-border/60 py-5 sm:border-b-0 sm:py-6 lg:border-r lg:pr-6 lg:last:border-r-0"
              >
                <principle.icon className="mt-0.5 size-4 shrink-0 text-gold" />
                <div>
                  <p className="text-[13px] font-semibold leading-5">
                    {principle.title}
                  </p>
                  <p className="mt-1 text-xs leading-5 text-muted-foreground">
                    {principle.copy}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Rubric */}
        <section id="rubric" className="scroll-mt-24">
          <div className="mx-auto grid max-w-6xl gap-14 px-5 py-20 sm:px-6 sm:py-24 lg:grid-cols-[0.9fr_1.1fr] lg:gap-16">
            <motion.div {...fadeUp}>
              <p className="font-mono text-[10px] uppercase tracking-[0.26em] text-gold">
                01 · The rubric
              </p>
              <h2 className="mt-4 font-display text-4xl leading-[1.02] tracking-[-0.01em] sm:text-5xl">
                A grade you can
                <br />
                <span className="italic text-gold">argue with.</span>
              </h2>
              <p className="mt-5 max-w-md text-[15px] leading-7 text-muted-foreground">
                Four lines. Fixed weights. Log scales so a decade of work
                doesn't get flattened by one breakout repo. Every report shows
                the raw points, so a disagreement becomes a conversation
                instead of a black box.
              </p>

              <div className="mt-9 border-t border-border">
                {grades.map((grade, index) => (
                  <div
                    key={grade.title}
                    className="flex items-center justify-between border-b border-border py-3"
                  >
                    <div className="flex items-center gap-3">
                      <span className="font-mono text-[9px] text-muted-foreground/70">
                        0{index + 1}
                      </span>
                      <span className="text-sm">{grade.title}</span>
                    </div>
                    <span className="font-mono text-[10px] tracking-[0.08em] text-muted-foreground">
                      {grade.range}
                    </span>
                  </div>
                ))}
              </div>
            </motion.div>

            <motion.div {...fadeUp} transition={{ ...fadeUp.transition, delay: 0.1 }}>
              <div className="rounded-xl border border-border bg-card p-6 shadow-[0_25px_60px_-50px_rgba(50,35,10,0.7)] sm:p-8">
                <div className="flex items-center justify-between border-b border-border pb-4">
                  <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-muted-foreground">
                    Score composition
                  </p>
                  <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-gold">
                    100 points
                  </p>
                </div>

                <div className="mt-2">
                  {rubric.map((line) => (
                    <div
                      key={line.label}
                      className="border-b border-border/70 py-5 last:border-b-0"
                    >
                      <div className="flex items-baseline justify-between gap-4">
                        <h3 className="font-display text-2xl">{line.label}</h3>
                        <span className="font-mono text-[10px] tracking-[0.12em] text-muted-foreground">
                          {line.weight} PTS
                        </span>
                      </div>
                      <div className="mt-2 h-1 overflow-hidden rounded-full bg-secondary">
                        <div
                          className="h-full rounded-full bg-gold"
                          style={{ width: `${line.weight}%` }}
                        />
                      </div>
                      <p className="mt-3 max-w-xl text-[13px] leading-6 text-muted-foreground">
                        {line.description}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
              <p className="mt-4 flex items-start gap-2 text-xs leading-5 text-muted-foreground">
                <Star className="mt-0.5 size-3.5 shrink-0 text-gold" />
                Repos are sampled from the 100 most recently pushed public
                repositories. Forks are included; archived repos count as part
                of the record.
              </p>
            </motion.div>
          </div>
        </section>

        {/* Method */}
        <section id="method" className="scroll-mt-24 bg-ink text-paper">
          <div className="mx-auto max-w-6xl px-5 py-20 sm:px-6 sm:py-24">
            <div className="grid gap-12 lg:grid-cols-[0.85fr_1.15fr] lg:gap-16">
              <motion.div {...fadeUp}>
                <p className="font-mono text-[10px] uppercase tracking-[0.26em] text-gold">
                  02 · Method
                </p>
                <h2 className="mt-4 font-display text-4xl leading-[1.02] sm:text-5xl">
                  Three steps,
                  <br />
                  <span className="italic text-gold">no ceremony.</span>
                </h2>
                <p className="mt-5 max-w-md text-[15px] leading-7 text-paper/60">
                  Built for the reviewer with twelve tabs open. Enter a handle,
                  read the transcript, keep the names worth remembering.
                </p>
                <Button
                  asChild
                  className="mt-8 bg-paper text-ink hover:bg-paper/90"
                >
                  <Link to={isAuthenticated ? "/dashboard" : "/auth?returnTo=/dashboard"}>
                    Open the grading desk
                    <ArrowRight className="size-4" />
                  </Link>
                </Button>
              </motion.div>

              <div className="divide-y divide-white/10 border-y border-white/10">
                {[
                  {
                    number: "01",
                    title: "Enter a handle",
                    copy: "Any public GitHub username. No OAuth, no scopes, no private data touched. Reports are cached for 15 minutes to stay inside the public rate limit.",
                  },
                  {
                    number: "02",
                    title: "Read the transcript",
                    copy: "A 0–100 score, a Latin honor, four weighted lines, language mix, and the six repos carrying the most stars. Every number has a reason attached.",
                  },
                  {
                    number: "03",
                    title: "Keep an honors roll",
                    copy: "Sign in to save profiles and write down why they made the cut. Your notes stay with your account, not in a spreadsheet you'll forget.",
                  },
                ].map((step) => (
                  <motion.div
                    key={step.number}
                    {...fadeUp}
                    className="grid grid-cols-[3rem_1fr] gap-4 py-7 sm:grid-cols-[4rem_1fr]"
                  >
                    <span className="font-mono text-[11px] tracking-[0.16em] text-gold">
                      {step.number}
                    </span>
                    <div>
                      <h3 className="font-display text-2xl text-paper">
                        {step.title}
                      </h3>
                      <p className="mt-2 max-w-lg text-[13.5px] leading-6 text-paper/60">
                        {step.copy}
                      </p>
                    </div>
                  </motion.div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* Honors roll */}
        <section id="honors" className="scroll-mt-24">
          <div className="mx-auto grid max-w-6xl items-center gap-14 px-5 py-20 sm:px-6 sm:py-24 lg:grid-cols-2 lg:gap-20">
            <motion.div {...fadeUp}>
              <p className="font-mono text-[10px] uppercase tracking-[0.26em] text-gold">
                03 · Honors roll
              </p>
              <h2 className="mt-4 font-display text-4xl leading-[1.02] sm:text-5xl">
                A shortlist with
                <br />
                <span className="italic text-gold">a paper trail.</span>
              </h2>
              <p className="mt-5 max-w-md text-[15px] leading-7 text-muted-foreground">
                Grades start the conversation; notes finish it. Save a profile
                to your honors roll, attach the reason you're interested, and
                come back when the role is real.
              </p>
              <ul className="mt-7 space-y-3 text-sm text-foreground/80">
                {[
                  "Save any graded profile in one click",
                  "Attach a private note, up to 280 characters",
                  "Your roll, your account — not a shared leaderboard",
                ].map((item) => (
                  <li key={item} className="flex items-start gap-2.5">
                    <Check className="mt-0.5 size-4 shrink-0 text-gold" />
                    {item}
                  </li>
                ))}
              </ul>
              <Button
                variant="outline"
                className="mt-8 gap-2 border-gold/40 bg-transparent hover:bg-gold-soft/40"
                asChild
              >
                <Link to={isAuthenticated ? "/dashboard" : "/auth?returnTo=/dashboard"}>
                  Start your honors roll
                  <ArrowRight className="size-4" />
                </Link>
              </Button>
            </motion.div>

            <motion.div
              {...fadeUp}
              transition={{ ...fadeUp.transition, delay: 0.1 }}
              className="relative"
            >
              <div className="absolute inset-x-6 -bottom-3 top-6 rounded-xl border border-border bg-card/60" />
              <div className="relative rounded-xl border border-border bg-card p-5 shadow-[0_30px_70px_-50px_rgba(50,35,10,0.8)] sm:p-6">
                <div className="flex items-center justify-between border-b border-border pb-4">
                  <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-muted-foreground">
                    Honors roll · winter 2026
                  </p>
                  <Bookmark className="size-4 text-gold" />
                </div>
                <div className="divide-y divide-border/70">
                  {[
                    {
                      initials: "M",
                      name: "Mira K.",
                      login: "@mirak",
                      score: 91,
                      grade: "Summa Cum Laude",
                      note: "Strong systems work. Ping about the infra role.",
                    },
                    {
                      initials: "D",
                      name: "Devan N.",
                      login: "@dvn",
                      score: 84,
                      grade: "Magna Cum Laude",
                      note: "Great DX writing. Follow up after the conference.",
                    },
                    {
                      initials: "L",
                      name: "Lune A.",
                      login: "@lune",
                      score: 77,
                      grade: "Magna Cum Laude",
                      note: "Quiet but consistent. Worth a first call.",
                    },
                  ].map((person) => (
                    <div key={person.login} className="flex gap-3.5 py-4">
                      <div className="flex size-10 shrink-0 items-center justify-center rounded-full border border-gold/25 bg-gold-soft/40 font-display text-lg text-gold">
                        {person.initials}
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-baseline justify-between gap-x-3">
                          <p className="text-sm font-semibold">
                            {person.name}{" "}
                            <span className="font-normal text-muted-foreground">
                              {person.login}
                            </span>
                          </p>
                          <span className="font-mono text-[9px] uppercase tracking-[0.1em] text-gold">
                            {person.score} · {person.grade}
                          </span>
                        </div>
                        <p className="mt-1.5 text-xs leading-5 text-muted-foreground">
                          {person.note}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
                <div className="mt-2 flex items-center justify-between rounded-lg bg-muted/70 px-3 py-2.5">
                  <p className="font-mono text-[9px] uppercase tracking-[0.16em] text-muted-foreground">
                    3 profiles · 1 shortlist
                  </p>
                  <div className="flex items-center gap-1.5 text-[10px] text-muted-foreground">
                    <GitFork className="size-3" />
                    Your account
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        </section>

        {/* Final CTA */}
        <section className="border-t border-border bg-gold-soft/30">
          <div className="mx-auto max-w-3xl px-5 py-20 text-center sm:px-6">
            <p className="font-mono text-[10px] uppercase tracking-[0.26em] text-gold">
              The desk is open
            </p>
            <h2 className="mt-4 font-display text-4xl leading-[1.02] sm:text-6xl">
              Read a GitHub.
              <br />
              Make a <span className="italic text-gold">call.</span>
            </h2>
            <p className="mx-auto mt-5 max-w-lg text-[15px] leading-7 text-muted-foreground">
              Grade a profile in seconds, then keep the ones worth a second
              look. The rubric does the arithmetic; you do the judgment.
            </p>
            <div className="mx-auto mt-8 max-w-md text-left">
              <GradeForm size="large" />
            </div>
          </div>
        </section>
      </main>

      <footer className="bg-ink text-paper/70">
        <div className="mx-auto grid max-w-6xl gap-10 px-5 py-12 sm:px-6 md:grid-cols-[1.4fr_1fr_1fr]">
          <div>
            <Wordmark className="[&>span]:text-paper" />
            <p className="mt-4 max-w-xs text-xs leading-5 text-paper/50">
              A grading desk for public GitHub profiles. Built on public data,
              a published rubric, and a reviewer's notes.
            </p>
          </div>
          <div>
            <p className="font-mono text-[9px] uppercase tracking-[0.22em] text-paper/40">
              Product
            </p>
            <div className="mt-3 flex flex-col gap-2 text-xs">
              <Link to="/dashboard" className="hover:text-paper">
                Grading desk
              </Link>
              <a href="#rubric" className="hover:text-paper">
                The rubric
              </a>
              <a href="#honors" className="hover:text-paper">
                Honors roll
              </a>
            </div>
          </div>
          <div>
            <p className="font-mono text-[9px] uppercase tracking-[0.22em] text-paper/40">
              Fine print
            </p>
            <p className="mt-3 text-xs leading-5 text-paper/50">
              Uses the GitHub REST API. Not affiliated with GitHub, Inc. Scores
              are opinionated, not authoritative.
            </p>
          </div>
        </div>
        <div className="border-t border-white/10">
          <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-2 px-5 py-4 font-mono text-[9px] uppercase tracking-[0.16em] text-paper/35 sm:flex-row sm:items-center sm:px-6">
            <span>© 2026 Cumlaude</span>
            <span>Public data · Open rubric · No fast hires</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
