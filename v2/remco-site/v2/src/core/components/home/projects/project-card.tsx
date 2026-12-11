import { cssVars } from "./css-vars";
import { GithubGlyph, GlobeGlyph } from "./glyphs";
import { LazyShot } from "./lazy-shot";
import { MetaNumber } from "./meta-number";
import type { Project } from "./projects-data";
import { ShotPoster } from "./shot-poster";
import { StackItem } from "./stack-item";

type Props = {
  project: Project;
};

function parseMetric(text: string) {
  const compact = /k$/i.test(text);
  const value = Number.parseFloat(text.replaceAll(",", "")) * (compact ? 1000 : 1);
  return { value: Math.round(value), compact };
}

export function ProjectCard({ project }: Props) {
  const peak = Math.max(...project.weeks);
  const peakAt = project.weeks.indexOf(peak);
  const recent = project.weeks.reduce((sum, value) => sum + value, 0);
  const commits = parseMetric(project.commits);
  const extra = parseMetric(project.extra[0]);
  const links = [
    { label: "Live", href: project.href, glyph: <GlobeGlyph /> },
    { label: "GitHub", href: project.github, glyph: <GithubGlyph /> },
  ];

  return (
    <article
      className="group ps-card pj-card"
      data-card={project.slug}
      data-flip={project.widget === "capture" ? "" : undefined}
      data-wide={project.widget ? "" : undefined}
      style={cssVars({ "--accent": project.accent })}
    >
      <i aria-hidden="true" className="ps-marks" />
      <div className="ps-card-in pj-in">
        {project.widget ? (
          <LazyShot url={project.url} widget={project.widget}>
            <ShotPoster widget={project.widget} />
          </LazyShot>
        ) : null}
        <div className="pj-body">
          <h3 className="pj-title">
            <span>{project.title}</span>
            <span className="pj-badge">{project.badge}</span>
          </h3>
          <p className="pj-desc">{project.desc}</p>
          <figure
            className="pj-graph"
            style={cssVars({
              "--px": `${(((peakAt + 0.5) / project.weeks.length) * 100).toFixed(1)}%`,
            })}
          >
            <div aria-hidden="true" className="pj-bars">
              {project.weeks.map((value, week) => {
                const level = Math.sqrt(value / peak);
                return (
                  <i
                    key={week}
                    style={cssVars(
                      { "--i": week, "--v": level.toFixed(3) },
                      { height: `${value ? Math.max(8, level * 100).toFixed(1) : 0}%` },
                    )}
                  />
                );
              })}
            </div>
            <figcaption>
              <span>
                <b>{recent.toLocaleString("en")}</b> commits in the past 52 weeks
              </span>
              <span>peak {peak}/wk</span>
            </figcaption>
          </figure>
          <ul aria-label="Tech stack" className="pj-stack">
            {project.stack.map((tool) => (
              <StackItem key={tool} tool={tool} />
            ))}
          </ul>
          <div className="pj-foot">
            <div className="pj-actions">
              {links.map((link) => (
                <a
                  className="btn group/glyph gap-1.5 rounded-sm px-2 py-1 text-muted-foreground hover:text-foreground focus-visible:text-foreground active:scale-[0.97]"
                  href={link.href}
                  key={link.label}
                  rel="noopener"
                  target="_blank"
                >
                  {link.glyph}
                  {link.label}
                </a>
              ))}
            </div>
            <span className="pj-meta">
              <b>
                <MetaNumber
                  compact={commits.compact}
                  order={0}
                  slug={project.slug}
                  value={commits.value}
                />
              </b>
              <span>commits</span>
              <b>
                <MetaNumber
                  compact={extra.compact}
                  order={1}
                  slug={project.slug}
                  value={extra.value}
                />
              </b>
              <span>{project.extra[1]}</span>
            </span>
          </div>
        </div>
      </div>
    </article>
  );
}
