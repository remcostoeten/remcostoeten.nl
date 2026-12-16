import type { Project } from "../projects-data";

type Props = {
  project: Project;
};

export function ProjectPanel({ project }: Props) {
  return (
    <div className="flex h-full flex-col px-7 pt-7 pb-6">
      <p className="text-[14px]/6 text-foreground">{project.description}</p>
      <ul className="mt-4 grid gap-y-1.5 text-[13px]/5 text-muted-foreground">
        {project.highlights.map((highlight) => (
          <li className="flex gap-2.5" key={highlight}>
            <span
              aria-hidden="true"
              className="mt-2 size-1 shrink-0 rounded-full bg-(--tile-accent)"
            />
            {highlight}
          </li>
        ))}
      </ul>
      <dl className="mt-4 grid grid-cols-[auto_1fr] gap-x-3 gap-y-1 font-mono text-[11px]/4 text-muted-foreground">
        <dt className="tracking-wide uppercase">Runs on</dt>
        <dd className="text-foreground/80">{project.runs}</dd>
        <dt className="tracking-wide uppercase">Built with</dt>
        <dd className="text-foreground/80">{project.stack.join(" · ")}</dd>
      </dl>
      <div className="mt-auto flex flex-wrap gap-2 pt-5">
        <a
          className="inline-flex h-9 items-center gap-2 rounded-sm bg-foreground px-3.5 text-[13px] text-background outline-none transition-[opacity,scale] duration-150 ease-out hover:opacity-90 focus-visible:opacity-90 active:scale-[0.97]"
          href={project.site.href}
          rel="noopener"
          target="_blank"
        >
          {project.site.label}
          <span aria-hidden="true">↗</span>
        </a>
        <a
          className="inline-flex h-9 items-center gap-2 rounded-sm bg-[color-mix(in_oklab,var(--foreground)_10%,var(--color-page-bg))] px-3.5 text-[13px] outline-none transition-[background-color,scale] duration-150 ease-out hover:bg-[color-mix(in_oklab,var(--foreground)_16%,var(--color-page-bg))] focus-visible:bg-[color-mix(in_oklab,var(--foreground)_16%,var(--color-page-bg))] active:scale-[0.97]"
          href={project.github}
          rel="noopener"
          target="_blank"
        >
          GitHub
          <span aria-hidden="true">↗</span>
        </a>
      </div>
    </div>
  );
}
