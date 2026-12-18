import { cacheLife, cacheTag } from "next/cache";
import { edgeCached } from "@/core/lib/edge-cache";
import type {
  ContributionCalendar,
  Href,
  IsoDate,
  IsoDateTime,
  PublicCommit,
} from "@/types/semantics";

type CalendarResponse = {
  data?: {
    user?: {
      contributionsCollection?: {
        contributionCalendar?: {
          weeks: { contributionDays: { date: IsoDate; contributionCount: number }[] }[];
        };
      };
    };
  };
};

type CommitSearchResponse = {
  items?: {
    html_url: Href;
    repository: { name: string; private: boolean };
    commit: { message: string; author: { date: string } };
  }[];
};

const user = "remcostoeten";
const calendarQuery = `query { user(login: "${user}") { contributionsCollection { contributionCalendar { weeks { contributionDays { date contributionCount } } } } } }`;

function headers() {
  const token = process.env.GITHUB_TOKEN;
  if (!token) return null;
  return {
    Accept: "application/vnd.github+json",
    Authorization: `Bearer ${token}`,
    "User-Agent": "remcostoeten.nl",
  };
}

async function loadCalendar(init: Record<string, string>): Promise<ContributionCalendar | null> {
  try {
    const response = await fetch("https://api.github.com/graphql", {
      method: "POST",
      headers: init,
      body: JSON.stringify({ query: calendarQuery }),
      signal: AbortSignal.timeout(5000),
    });
    if (!response.ok) return null;
    const body: CalendarResponse = await response.json();
    const weeks = body.data?.user?.contributionsCollection?.contributionCalendar?.weeks;
    const days = weeks?.flatMap((week) => week.contributionDays) ?? [];
    if (days.length === 0) return null;
    return { start: days[0].date, days: days.map((day) => day.contributionCount) };
  } catch {
    return null;
  }
}

async function loadCommits(
  init: Record<string, string>,
  limit: number,
): Promise<PublicCommit[] | null> {
  try {
    const query = new URLSearchParams({
      q: `author:${user} is:public`,
      sort: "author-date",
      order: "desc",
      per_page: String(limit),
    });
    const response = await fetch(`https://api.github.com/search/commits?${query}`, {
      headers: init,
      signal: AbortSignal.timeout(5000),
    });
    if (!response.ok) return null;
    const body: CommitSearchResponse = await response.json();
    const commits = (body.items ?? [])
      .filter((item) => !item.repository.private)
      .map((item) => ({
        repo: item.repository.name,
        message: item.commit.message.split("\n")[0],
        date: item.commit.author.date.slice(0, 10) as IsoDate,
        committedAt: item.commit.author.date as IsoDateTime,
        url: item.html_url,
      }));
    return commits.length > 0 ? commits : null;
  } catch {
    return null;
  }
}

/**
 * @name getContributionCalendar
 * @description Fetches the last year of public GitHub contribution counts, one number per day starting on a Sunday. Cached for an hour. Returns null without a token or when GitHub is unreachable.
 * @example
 * const calendar = await getContributionCalendar();
 */
export async function getContributionCalendar(): Promise<ContributionCalendar | null> {
  "use cache";
  cacheLife("hours");
  cacheTag("github:contributions");

  const init = headers();
  if (!init) return null;
  return edgeCached("github-contributions", 3600, () => loadCalendar(init));
}

/**
 * @name getRecentCommits
 * @description Fetches the latest commits authored in public repositories, newest first, with only the subject line of each message. Cached for fifteen minutes. Returns null without a token or when GitHub is unreachable.
 * @example
 * const commits = await getRecentCommits(5);
 */
export async function getRecentCommits(limit: number): Promise<PublicCommit[] | null> {
  "use cache";
  cacheLife({ stale: 300, revalidate: 900, expire: 86400 });
  cacheTag("github:commits");

  const init = headers();
  if (!init) return null;
  return edgeCached(`github-commits-${limit}`, 900, () => loadCommits(init, limit));
}
