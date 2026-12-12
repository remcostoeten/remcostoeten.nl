import { RevealSection } from "@/core/components/ui/reveal-section";
import { CommitFeed } from "./commit-feed";
import { lastTrack } from "./commits";
import { ContributionCard } from "./contribution-card";
import { contributionDate, contributionDays, formatContributionMonth } from "./contributions";
import { NowListening } from "./now-listening";
import "./activity.css";

const weeks = Math.ceil(contributionDays.length / 7);
const total = contributionDays.reduce((sum, count) => sum + count, 0).toLocaleString("en");
const first = formatContributionMonth(contributionDate(0), true);
const last = formatContributionMonth(contributionDate(contributionDays.length - 1), true);
const monthLabels = Array.from({ length: weeks - 2 }, (_, week) => contributionDate(week * 7))
  .map((date, week) => ({ date, week }))
  .filter(({ date }) => date.getUTCDate() <= 7);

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
        <article className="group ps-card">
          <i className="ps-marks" aria-hidden="true" />
          <ContributionCard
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
        <CommitFeed />
        <NowListening {...lastTrack} />
      </div>
    </RevealSection>
  );
}
