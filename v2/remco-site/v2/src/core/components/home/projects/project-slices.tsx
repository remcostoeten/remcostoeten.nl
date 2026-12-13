import { getImageProps } from "next/image";
import { projects } from "./projects-data";
import { SliceGroup } from "./slice-group";

const linkClass =
  "pointer-events-auto rounded-sm border border-white/15 bg-black/60 px-2 py-1 font-mono text-[10px] text-white/80 outline-none backdrop-blur-sm transition-colors duration-150 hover:bg-white/15 hover:text-white focus-visible:bg-white/15 focus-visible:text-white";

export function ProjectSlices() {
  return (
    <SliceGroup>
      {projects.map((project, index) => {
        const name = project.title.split(" - ")[0];
        const { props: shot } = getImageProps({
          alt: project.shot.alt,
          className:
            "absolute top-0 left-0 h-full w-auto max-w-none min-w-full object-cover object-top-left max-sm:w-full",
          height: project.shot.height,
          quality: 60,
          sizes: "(max-width: 639px) calc(100vw - 50px), 384px",
          src: project.shot.src,
          width: project.shot.width,
        });
        return (
          <div
            aria-label={`${name}, ${project.tagline}`}
            className="group/slice relative min-w-0 flex-[1] cursor-pointer overflow-hidden rounded-md border border-(--color-border-subtle) bg-black outline-none transition-[flex-grow,border-color] duration-[380ms] ease-(--ease-out-quint) focus-visible:border-foreground/60 data-[open]:flex-[6.4] data-[open]:cursor-default max-sm:aspect-16/10 max-sm:flex-none motion-reduce:transition-[border-color]"
            data-open={index === 0 ? "" : undefined}
            data-slice=""
            key={project.slug}
            role="group"
            tabIndex={0}
          >
            <img {...shot} alt={project.shot.alt} />
            <div
              aria-hidden="true"
              className="absolute inset-0 grid place-items-center bg-black/65 transition-opacity duration-300 ease-out group-data-[open]/slice:opacity-0 max-sm:hidden"
            >
              <span className="rotate-180 font-reckless text-[20px] font-light tracking-[-0.01em] text-white [writing-mode:vertical-rl]">
                {name}
              </span>
            </div>
            <div className="pointer-events-none invisible absolute inset-x-0 bottom-0 flex items-end justify-between gap-3 bg-linear-to-t from-black/90 via-black/55 to-transparent px-3 pt-12 pb-3 opacity-0 transition-[opacity,visibility] duration-200 ease-out group-data-[open]/slice:visible group-data-[open]/slice:opacity-100 group-data-[open]/slice:delay-150 max-sm:visible max-sm:opacity-100">
              <div className="min-w-0">
                <h3 className="flex items-center gap-2 text-[15px] font-medium text-white">
                  {name}{" "}
                  <span className="rounded-[3px] border border-white/25 px-1 font-mono text-[9px]/[14px] tracking-[0.06em] text-white/70 uppercase">
                    {project.badge}
                  </span>
                </h3>
                <p className="mt-0.5 truncate text-[12px] text-white/70 max-sm:whitespace-normal">
                  {project.tagline} · {project.commits} commits
                </p>
              </div>
              <p className="flex shrink-0 gap-1.5">
                <a
                  aria-label={`${name}, live site`}
                  className={linkClass}
                  href={project.href}
                  rel="noopener"
                  target="_blank"
                >
                  Live
                </a>
                <a
                  aria-label={`${name} on GitHub`}
                  className={linkClass}
                  href={project.github}
                  rel="noopener"
                  target="_blank"
                >
                  GitHub
                </a>
              </p>
            </div>
          </div>
        );
      })}
    </SliceGroup>
  );
}
