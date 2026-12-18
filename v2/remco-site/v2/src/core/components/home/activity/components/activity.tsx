import { Suspense } from "react";
import { tracks } from "@/core/components/home/intro/data/tracks";
import { RevealSection } from "@/core/components/ui/reveal-section";
import { getContributionCalendar, getRecentCommits } from "@/core/lib/github";
import { getListening } from "@/core/lib/spotify";
import type { ContributionCalendar } from "@/types/semantics";
import { CommitFeed } from "./commit-feed";
import { ContributionCard } from "./contribution-card";
import { contributionDate, formatContributionMonth } from "../utils/contributions";
import { ListeningCard } from "./listening-card";
import "../styles/activity.css";

type CalendarProps = {
  calendar: ContributionCalendar;
};

function Contributions({ calendar }: CalendarProps) {
  const { start, days } = calendar;
  const weeks = Math.ceil(days.length / 7);
  const total = days.reduce((sum, count) => sum + count, 0).toLocaleString("en");
  const first = formatContributionMonth(contributionDate(start, 0), true);
  const last = formatContributionMonth(contributionDate(start, days.length - 1), true);
  const monthLabels = Array.from({ length: weeks - 2 }, (_, week) =>
    contributionDate(start, week * 7),
  )
    .map((date, week) => ({ date, week }))
    .filter(({ date }) => date.getUTCDate() <= 7);

  return (
    <article className="group ps-card">
      <i className="ps-marks" aria-hidden="true" />
      <ContributionCard
        days={days}
        start={start}
        label={`GitHub contributions from ${first} to ${last}, ${total} in total. Use the arrow keys to read single days.`}
        weeks={weeks}
        months={
          <div className="ac-months" aria-hidden="true">
            {monthLabels.map(({ date, week }) => (
              <span key={week} style={{ left: `calc(${week} * (100% + 2px) / ${weeks})` }}>
                {formatContributionMonth(date)}
              </span>
            ))}
          </div>
        }
        legend={
          <div className="ac-legend">
            <span>
              <b>{total}</b> contributions · {first} - {last}
            </span>
            <span className="ac-scale" aria-hidden="true">
              Less
              <i data-l="0" />
              <i data-l="1" />
              <i data-l="2" />
              <i data-l="3" />
              <i data-l="4" />
              More
            </span>
          </div>
        }
      />
    </article>
  );
}

const emptyDays: readonly number[] = Array.from({ length: 53 * 7 }, () => 0);

function GitHubFallback() {
  return (
    <>
      <article className="group ps-card" inert>
        <i className="ps-marks" />
        <ContributionCard
          days={emptyDays}
          start="2026-01-04"
          label="Loading GitHub contributions"
          weeks={53}
          months={<div className="ac-months" />}
          legend={
            <div className="ac-legend">
              <span>&nbsp;</span>
            </div>
          }
        />
      </article>
      <div className="ac-feed" inert>
        <span className="ac-glyph" />
        <div className="ac-text">
          <span className="ac-where">&nbsp;</span>
          <span className="ac-msg">&nbsp;</span>
        </div>
      </div>
    </>
  );
}

async function GitHubActivity() {
  const [calendar, commits] = await Promise.all([getContributionCalendar(), getRecentCommits(5)]);

  return (
    <>
      {calendar && <Contributions calendar={calendar} />}
      {commits && <CommitFeed commits={commits} />}
    </>
  );
}

async function Listening() {
  const listening = await getListening(7);

  return (
    <ListeningCard
      playing={listening?.playing ?? false}
      recent={listening !== null}
      tracks={listening?.tracks ?? tracks}
    />
  );
}

export function Activity() {
  return (
    <RevealSection className="ps-sec" id="activity">
      <header className="ps-head">
        <h2>Activity</h2>
        <span className="ps-meta">2026</span>
      </header>
      <div className="ps-body">
        <p className="ps-lead">
          Besides my professional work, I also build a lot of open source. Primarily I&apos;ve been
          working on <a href="https://skriuw.app/app">Skriuw</a>, a Notion-like desktop application,
          and <a href="https://doradb.app/app">DoraDB</a>, both currently in beta.
        </p>
        <Suspense fallback={<GitHubFallback />}>
          <GitHubActivity />
        </Suspense>
        <Suspense fallback={<ListeningCard playing={false} recent={false} tracks={tracks} />}>
          <Listening />
        </Suspense>
      </div>
    </RevealSection>
  );
}
