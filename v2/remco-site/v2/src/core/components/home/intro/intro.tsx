import { Fragment } from "react";
import { site } from "@/core/configs/site-config";
import { CopyEmailButton } from "./copy-email-button";
import { projectLinks } from "./intro-data";
import { GithubGlyph, LinkedinGlyph, ResumeGlyph } from "./intro-icons";
import { MusicFan } from "./music-fan";
import { OutLink } from "./out-link";
import { ProjectFan } from "./project-fan";
import { ResumeButton } from "./resume-button";
import { tracks } from "./tracks";
import "./intro.css";

const inlineLinkClass =
  "text-foreground underline decoration-foreground/25 underline-offset-4 transition-colors duration-150 outline-none hover:decoration-foreground focus-visible:decoration-foreground";

function separator(index: number, count: number) {
  if (index === count - 1) return "";
  if (index === count - 2) return ", and ";
  return ", ";
}

export function Intro() {
  const recent = tracks.slice(0, 3);
  const listening = recent.map((track) => `${track.name} by ${track.artist}`).join(", ");

  return (
    <section className="ps-sec" data-reveal id="intro">
      <header className="ps-head">
        <h2>Profile</h2>
        <span className="ps-meta">rev 2026.12</span>
      </header>
      <div className="ps-body">
        <div className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div aria-hidden="true" className="ps-mono">
              <i className="ps-marks" />
              RS
            </div>
            <div>
              <h1 className="font-reckless text-xl leading-6 font-light tracking-tight">
                Hi, I'm Remco Stoeten
              </h1>
              <p className="text-xs leading-4 text-muted-foreground">
                Software Engineer <span className="px-0.5 text-[#525252]">·</span> Netherlands
              </p>
            </div>
          </div>
          <p className="font-jetbrains_mono text-[10px] leading-4 text-[#878787] max-[480px]:hidden">
            52.84° N, 5.71° E
          </p>
        </div>
        <div className="mt-6 flex flex-col gap-3 text-sm leading-6 text-muted-foreground">
          <p className="text-[15px] leading-[1.6] text-foreground/85">
            A Dutch software engineer with a degree in graphic design. Front-end for SaaS, agencies,
            gov tech and e-learning, now doing whatever the automotive business needs.
          </p>
          <p>
            I hate ugly websites, so I obsess over UX and{" "}
            <span className="text-foreground">keyboard accessibility</span>, and I like being part
            of the architecture talk. I'm also a big advocate of{" "}
            <span className="text-foreground">open source</span>.
          </p>
          <p>
            After hours I work on&nbsp;
            <ProjectFan>
              <span className="chroma-text">personal software</span>
            </ProjectFan>
            . I can't stand slow software, so I build my own:{" "}
            {projectLinks.map((link, index) => (
              <Fragment key={link.label}>
                <a className={inlineLinkClass} href={link.href} rel="noopener" target="_blank">
                  {link.label}
                </a>{" "}
                for {link.purpose}
                {separator(index, projectLinks.length)}
              </Fragment>
            ))}
            . Usually with&nbsp;
            <MusicFan tracks={recent}>
              <span aria-hidden="true" className="music-word inline-flex">
                {[..."music"].map((letter, index) => (
                  <span
                    className="music-letter"
                    key={index}
                    style={{ transitionDelay: `${index * 40}ms` }}
                  >
                    {letter}
                  </span>
                ))}
              </span>
              <span className="sr-only">music, recently: {listening}</span>
            </MusicFan>
            &nbsp;on.
          </p>
        </div>
        <div className="mt-6 flex flex-wrap gap-2">
          <OutLink href={site.links.github} label="GitHub">
            <GithubGlyph />
          </OutLink>
          <OutLink href={site.links.linkedin} label="LinkedIn">
            <LinkedinGlyph />
          </OutLink>
          <ResumeButton>
            <ResumeGlyph />
          </ResumeButton>
          <CopyEmailButton domain={site.email.domain} user={site.email.user} />
        </div>
      </div>
    </section>
  );
}
