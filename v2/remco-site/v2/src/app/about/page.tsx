import Image from "next/image";
import Link from "next/link";
import { site } from "@/core/configs/site-config";
import { PageHeader } from "@/core/components/ui/page-header";
import { SectionBand } from "@/core/components/ui/section-band";
import { pageSEO } from "@/core/lib/seo";
import type { Href } from "@/types/semantics";

export const metadata = pageSEO({
  title: "About",
  description:
    "About Remco Stoeten: a Dutch software engineer who started in graphic design and has spent ten years in front-end, mostly React, TypeScript and Next.js.",
  path: "/about",
});

const skillGroups = [
  { label: "Frontend", skills: ["React", "Next.js", "TypeScript", "Tailwind CSS", "Motion"] },
  { label: "Data and APIs", skills: ["Node.js", "PostgreSQL", "SQLite", "Drizzle ORM", "GraphQL"] },
  { label: "Native", skills: ["Rust", "Tauri", "GTK4", "Go"] },
  { label: "Workflow", skills: ["Bun", "Docker", "Cloudflare", "Linux", "Figma"] },
] as const;

const projects: readonly { name: string; description: string; href: Href; status?: string }[] = [
  {
    name: "Skriuw",
    description: "A Notion-like desktop app.",
    href: "https://skriuw.com",
    status: "Beta",
  },
  {
    name: "DoraDB",
    description: "A cross-platform database manager.",
    href: "https://doradb.app",
    status: "Beta",
  },
  {
    name: "Kiekje",
    description: "A screenshot tray app for KDE Plasma and Hyprland.",
    href: "https://github.com/remcostoeten/kiekje",
    status: "Alpha",
  },
  {
    name: "npm packages",
    description:
      "use-shortcut, Auth Drawer and a few more, so I never have to build the same UI twice.",
    href: "/packages",
  },
];

const profiles = [
  { label: "GitHub", href: site.links.github },
  { label: "LinkedIn", href: site.links.linkedin },
  { label: "X", href: site.links.x },
] as const;

type ProjectLinkProps = {
  href: Href;
  children: React.ReactNode;
};

function ProjectLink({ href, children }: ProjectLinkProps) {
  if (href.startsWith("/")) return <Link href={href}>{children}</Link>;
  return (
    <a href={href} rel="noopener noreferrer" target="_blank">
      {children}
    </a>
  );
}

export default function AboutPage() {
  return (
    <>
      <PageHeader
        lead="Dutch software engineer who started in graphic design and ended up ten years deep in front-end."
        meta={`${site.jobTitle} · Netherlands`}
        title="About"
        trail={[{ href: "/about", label: "About" }]}
      />
      <SectionBand />
      <section className="ps-sec" data-shown="">
        <header className="ps-head">
          <h2>Remco Stoeten</h2>
          <span className="ps-meta flex gap-3">
            {profiles.map((profile) => (
              <a
                className="ps-crumb"
                href={profile.href}
                key={profile.label}
                rel="noopener noreferrer"
                target="_blank"
              >
                {profile.label}
              </a>
            ))}
          </span>
        </header>
        <div className="ps-body flex flex-col gap-6 sm:flex-row sm:items-start">
          <Image
            alt="Portrait of Remco Stoeten"
            className="size-20 shrink-0 rounded-full border border-(--color-border-subtle)"
            height={224}
            sizes="80px"
            src="/about/remco-stoeten.webp"
            width={224}
          />
          <div className="ps-prose">
            <p>
              I&apos;m a Dutch software engineer who started in graphic design and ended up ten
              years deep in front-end. I&apos;ve shipped for e-commerce, SaaS, government,
              e-learning, film and TV, and automotive. Greenfield and legacy, so I&apos;ve seen my
              share of both.
            </p>
            <p>
              Most of my work is React, TypeScript, and Next.js. I care about interfaces that feel
              instant and type systems that actually pull their weight. I hold unreasonably strong
              opinions about small things, like whether you should ever write an arrow function.
            </p>
          </div>
        </div>
      </section>
      <SectionBand />
      <section className="ps-sec" data-shown="">
        <header className="ps-head">
          <h2>What I&apos;m working on</h2>
        </header>
        <div className="ps-body space-y-5">
          <div className="ps-prose">
            <h3 className="!mt-0">NextGen Automotive Group</h3>
            <p>
              By day, I work full-stack on customer portals and internal tooling for the automotive
              business.
            </p>
            <p>The rest of the time I overengineer open source. I&apos;m in no rush.</p>
          </div>
          <div className="ps-card">
            <ul className="ps-card-in divide-y divide-(--color-border-subtle)">
              {projects.map((project) => (
                <li
                  className="grid gap-1 px-4 py-3 text-[13px] sm:grid-cols-[9rem_minmax(0,1fr)] sm:gap-x-4"
                  key={project.name}
                >
                  <span className="flex items-baseline gap-2 text-foreground underline-offset-3 [&_a]:underline [&_a]:decoration-foreground/25 hover:[&_a]:decoration-foreground">
                    <ProjectLink href={project.href}>{project.name}</ProjectLink>
                    {project.status ? (
                      <span className="font-mono text-[11px] text-muted-foreground">
                        {project.status}
                      </span>
                    ) : null}
                  </span>
                  <span className="text-muted-foreground">{project.description}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>
      <SectionBand />
      <section className="ps-sec" data-shown="">
        <header className="ps-head">
          <h2>Tools I use</h2>
        </header>
        <div className="ps-body grid gap-4">
          {skillGroups.map((group) => (
            <div
              className="grid gap-2 sm:grid-cols-[7rem_minmax(0,1fr)] sm:items-baseline sm:gap-3"
              key={group.label}
            >
              <h3 className="font-mono text-[11px] text-muted-foreground">{group.label}</h3>
              <ul aria-label={`${group.label} skills`} className="flex flex-wrap gap-2">
                {group.skills.map((skill) => (
                  <li className="tag" key={skill}>
                    {skill}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </section>
      <SectionBand />
      <section className="ps-sec" data-shown="">
        <header className="ps-head">
          <h2>Education</h2>
          <span className="ps-meta">2012 to 2016</span>
        </header>
        <div className="ps-body ps-prose">
          <h3 className="!mt-0">Interactive Graphic Design, ROC Friese Poort</h3>
          <p>
            The final two years were interactive web design. That&apos;s where the code took over.
          </p>
          <p>
            More React and TypeScript on <Link href="/blog">my blog</Link>, and the code on{" "}
            <a href={site.links.github} rel="noopener noreferrer" target="_blank">
              GitHub
            </a>
            .
          </p>
        </div>
      </section>
    </>
  );
}
