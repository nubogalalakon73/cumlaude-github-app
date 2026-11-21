import { getAuthUserId } from "@convex-dev/auth/server";
import { ConvexError, v } from "convex/values";
import { internal } from "./_generated/api";
import {
  action,
  internalMutation,
  internalQuery,
  mutation,
  query,
} from "./_generated/server";

const CACHE_TTL_MS = 15 * 60 * 1000;
const LOGIN_PATTERN = /^[a-z\d](?:[a-z\d]|-(?=[a-z\d])){0,38}$/i;

type GitHubUserResponse = {
  login: string;
  name: string | null;
  avatar_url: string;
  bio: string | null;
  company: string | null;
  location: string | null;
  blog: string | null;
  twitter_username: string | null;
  followers: number;
  following: number;
  public_repos: number;
  public_gists: number;
  created_at: string;
  updated_at: string;
  html_url: string;
};

type GitHubRepoResponse = {
  name: string;
  description: string | null;
  html_url: string;
  homepage: string | null;
  language: string | null;
  stargazers_count: number;
  forks_count: number;
  topics?: string[];
  fork: boolean;
  archived: boolean;
  pushed_at: string | null;
};

export type RepoCard = {
  name: string;
  description: string | null;
  url: string;
  homepage: string | null;
  language: string | null;
  stars: number;
  forks: number;
  pushedAt: string | null;
  topics: string[];
  fork: boolean;
  archived: boolean;
};

export type LanguageSlice = {
  name: string;
  repos: number;
  percent: number;
};

export type ScoreLine = {
  label: string;
  detail: string;
  points: number;
  max: number;
};

export type Report = {
  login: string;
  name: string | null;
  avatarUrl: string;
  bio: string | null;
  company: string | null;
  location: string | null;
  blog: string | null;
  twitter: string | null;
  githubUrl: string;
  followers: number;
  following: number;
  publicRepos: number;
  publicGists: number;
  createdAt: string;
  accountAgeYears: number;
  totalStars: number;
  totalForks: number;
  lastPushedAt: string | null;
  score: number;
  grade: string;
  gradeNote: string;
  breakdown: ScoreLine[];
  languages: LanguageSlice[];
  topRepos: RepoCard[];
  sampledRepos: number;
  fetchedAt: number;
};

export type LookupResult =
  | { ok: true; report: Report }
  | {
      ok: false;
      code: "not_found" | "rate_limited" | "error";
      message: string;
    };

function round(value: number) {
  return Math.round(Math.max(0, Math.min(100, value)));
}

function gradeFor(score: number): { grade: string; note: string } {
  if (score >= 85) {
    return {
      grade: "Summa Cum Laude",
      note: "A body of work with top marks. Review the pinned repos, then make the introduction.",
    };
  }
  if (score >= 70) {
    return {
      grade: "Magna Cum Laude",
      note: "Strong craft and clear reach. Worth a serious conversation.",
    };
  }
  if (score >= 55) {
    return {
      grade: "Cum Laude",
      note: "Solid signals with room to grow. A promising profile to keep an eye on.",
    };
  }
  if (score >= 35) {
    return {
      grade: "Honorable Mention",
      note: "Early or quiet profile. The trajectory matters more than the total here.",
    };
  }
  return {
    grade: "In Progress",
    note: "Few public signals yet. Read this as an unfinished transcript, not a verdict.",
  };
}

function buildReport(
  user: GitHubUserResponse,
  repos: GitHubRepoResponse[],
): Report {
  const totalStars = repos.reduce((sum, repo) => sum + repo.stargazers_count, 0);
  const totalForks = repos.reduce((sum, repo) => sum + repo.forks_count, 0);

  const starPoints = Math.min(
    40,
    40 * (Math.log10(1 + totalStars) / Math.log10(1 + 2500)),
  );
  const reachPoints = Math.min(
    25,
    25 * (Math.log10(1 + user.followers) / Math.log10(1 + 1000)),
  );
  const outputPoints = Math.min(
    20,
    20 * (Math.log10(1 + user.public_repos) / Math.log10(1 + 60)),
  );

  const pushedTimes = repos
    .map((repo) => (repo.pushed_at ? new Date(repo.pushed_at).getTime() : 0))
    .filter((time) => time > 0);
  const userUpdated = new Date(user.updated_at).getTime();
  const lastActive = Math.max(userUpdated, ...pushedTimes);
  const daysSinceActive = Math.max(
    0,
    (Date.now() - lastActive) / (1000 * 60 * 60 * 24),
  );
  const momentumPoints = Math.max(0, 15 * (1 - daysSinceActive / 540));

  const breakdown: ScoreLine[] = [
    {
      label: "Craft",
      detail: "Stars earned across sampled repos",
      points: Math.round(starPoints),
      max: 40,
    },
    {
      label: "Reach",
      detail: "Followers earned",
      points: Math.round(reachPoints),
      max: 25,
    },
    {
      label: "Output",
      detail: "Public repositories",
      points: Math.round(outputPoints),
      max: 20,
    },
    {
      label: "Momentum",
      detail: "Recent public activity",
      points: Math.round(momentumPoints),
      max: 15,
    },
  ];

  const score = round(
    starPoints + reachPoints + outputPoints + momentumPoints,
  );
  const { grade, note } = gradeFor(score);

  const languageCounts = new Map<string, number>();
  for (const repo of repos) {
    if (!repo.language) continue;
    languageCounts.set(
      repo.language,
      (languageCounts.get(repo.language) ?? 0) + 1,
    );
  }
  const languageTotal = [...languageCounts.values()].reduce(
    (sum, count) => sum + count,
    0,
  );
  const languages: LanguageSlice[] = [...languageCounts.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, 6)
    .map(([name, count]) => ({
      name,
      repos: count,
      percent: languageTotal
        ? Math.round((count / languageTotal) * 100)
        : 0,
    }));

  const topRepos: RepoCard[] = [...repos]
    .sort((a, b) => b.stargazers_count - a.stargazers_count)
    .slice(0, 6)
    .map((repo) => ({
      name: repo.name,
      description: repo.description,
      url: repo.html_url,
      homepage: repo.homepage,
      language: repo.language,
      stars: repo.stargazers_count,
      forks: repo.forks_count,
      pushedAt: repo.pushed_at,
      topics: repo.topics ?? [],
      fork: repo.fork,
      archived: repo.archived,
    }));

  const accountAgeYears = Math.floor(
    (Date.now() - new Date(user.created_at).getTime()) /
      (1000 * 60 * 60 * 24 * 365.25),
  );

  return {
    login: user.login,
    name: user.name,
    avatarUrl: user.avatar_url,
    bio: user.bio,
    company: user.company,
    location: user.location,
    blog: user.blog,
    twitter: user.twitter_username,
    githubUrl: user.html_url,
    followers: user.followers,
    following: user.following,
    publicRepos: user.public_repos,
    publicGists: user.public_gists,
    createdAt: user.created_at,
    accountAgeYears,
    totalStars,
    totalForks,
    lastPushedAt: lastActive ? new Date(lastActive).toISOString() : null,
    score,
    grade,
    gradeNote: note,
    breakdown,
    languages,
    topRepos,
    sampledRepos: repos.length,
    fetchedAt: Date.now(),
  };
}

export const readCache = internalQuery({
  args: { login: v.string() },
  handler: async (ctx, { login }) => {
    return await ctx.db
      .query("githubProfiles")
      .withIndex("by_login", (q) => q.eq("login", login))
      .unique();
  },
});

export const writeCache = internalMutation({
  args: {
    login: v.string(),
    payload: v.string(),
    fetchedAt: v.number(),
  },
  handler: async (ctx, { login, payload, fetchedAt }) => {
    const existing = await ctx.db
      .query("githubProfiles")
      .withIndex("by_login", (q) => q.eq("login", login))
      .unique();
    if (existing) {
      await ctx.db.patch(existing._id, { payload, fetchedAt });
      return;
    }
    await ctx.db.insert("githubProfiles", { login, payload, fetchedAt });
  },
});

export const lookup = action({
  args: {
    login: v.string(),
    refresh: v.optional(v.boolean()),
  },
  handler: async (ctx, { login, refresh }): Promise<LookupResult> => {
    const normalized = login.trim().toLowerCase();
    if (!normalized) {
      return {
        ok: false,
        code: "not_found",
        message: "Enter a GitHub username to grade a profile.",
      };
    }
    if (!LOGIN_PATTERN.test(normalized)) {
      return {
        ok: false,
        code: "not_found",
        message:
          "That doesn't look like a GitHub username. Use letters, numbers, and single hyphens.",
      };
    }

    if (!refresh) {
      const cached = await ctx.runQuery(internal.github.readCache, {
        login: normalized,
      });
      if (cached && Date.now() - cached.fetchedAt < CACHE_TTL_MS) {
        try {
          const report = JSON.parse(cached.payload) as Report;
          return { ok: true, report };
        } catch {
          // Corrupt cache entry: fall through and fetch fresh data.
        }
      }
    }

    const headers: Record<string, string> = {
      Accept: "application/vnd.github+json",
      "User-Agent": "cumlaude-app",
      "X-GitHub-Api-Version": "2022-11-28",
    };
    if (process.env.GITHUB_TOKEN) {
      headers.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`;
    }

    let userResponse: Response;
    try {
      userResponse = await fetch(
        `https://api.github.com/users/${encodeURIComponent(normalized)}`,
        { headers },
      );
    } catch {
      return {
        ok: false,
        code: "error",
        message: "Could not reach GitHub. Check the connection and try again.",
      };
    }

    if (userResponse.status === 404) {
      return {
        ok: false,
        code: "not_found",
        message: `No GitHub profile found for "${login.trim()}". Check the spelling and try again.`,
      };
    }

    if (userResponse.status === 403 || userResponse.status === 429) {
      return {
        ok: false,
        code: "rate_limited",
        message:
          "GitHub's public rate limit is exhausted for now. Add a GITHUB_TOKEN key or try again in a little while.",
      };
    }

    if (!userResponse.ok) {
      return {
        ok: false,
        code: "error",
        message: "GitHub returned an unexpected response. Please try again.",
      };
    }

    const user = (await userResponse.json()) as GitHubUserResponse;

    let repos: GitHubRepoResponse[] = [];
    try {
      const repoResponse = await fetch(
        `https://api.github.com/users/${encodeURIComponent(user.login)}/repos?per_page=100&sort=pushed`,
        { headers },
      );
      if (repoResponse.ok) {
        repos = (await repoResponse.json()) as GitHubRepoResponse[];
      }
    } catch {
      // The profile is still gradeable without repository detail.
    }

    const report = buildReport(user, repos);

    await ctx.runMutation(internal.github.writeCache, {
      login: normalized,
      payload: JSON.stringify(report),
      fetchedAt: report.fetchedAt,
    });

    return { ok: true, report };
  },
});

export const listHonors = query({
  args: {},
  handler: async (ctx) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) return [];
    return await ctx.db
      .query("honors")
      .withIndex("by_user", (q) => q.eq("userId", userId))
      .order("desc")
      .collect();
  },
});

export const saveHonor = mutation({
  args: {
    login: v.string(),
    name: v.optional(v.string()),
    avatarUrl: v.optional(v.string()),
    score: v.number(),
    grade: v.string(),
    followers: v.number(),
    stars: v.number(),
    topLanguage: v.optional(v.string()),
    note: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) throw new ConvexError("Sign in to build an honors roll.");

    const login = args.login.trim().toLowerCase();
    if (!login) throw new ConvexError("A profile is required.");

    const note = args.note?.trim().slice(0, 280);
    const existing = await ctx.db
      .query("honors")
      .withIndex("by_user_login", (q) =>
        q.eq("userId", userId).eq("login", login),
      )
      .unique();

    if (existing) {
      await ctx.db.patch(existing._id, {
        name: args.name,
        avatarUrl: args.avatarUrl,
        score: args.score,
        grade: args.grade,
        followers: args.followers,
        stars: args.stars,
        topLanguage: args.topLanguage,
        note: note || existing.note,
      });
      return existing._id;
    }

    return await ctx.db.insert("honors", {
      userId,
      login,
      name: args.name,
      avatarUrl: args.avatarUrl,
      score: args.score,
      grade: args.grade,
      followers: args.followers,
      stars: args.stars,
      topLanguage: args.topLanguage,
      note,
      addedAt: Date.now(),
    });
  },
});

export const removeHonor = mutation({
  args: { honorId: v.id("honors") },
  handler: async (ctx, { honorId }) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) throw new ConvexError("Sign in to manage your honors roll.");
    const honor = await ctx.db.get(honorId);
    if (!honor || honor.userId !== userId) {
      throw new ConvexError("That entry is not on your honors roll.");
    }
    await ctx.db.delete(honorId);
  },
});

export const setHonorNote = mutation({
  args: { honorId: v.id("honors"), note: v.string() },
  handler: async (ctx, { honorId, note }) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) throw new ConvexError("Sign in to manage your honors roll.");
    const honor = await ctx.db.get(honorId);
    if (!honor || honor.userId !== userId) {
      throw new ConvexError("That entry is not on your honors roll.");
    }
    await ctx.db.patch(honorId, { note: note.trim().slice(0, 280) });
  },
});
