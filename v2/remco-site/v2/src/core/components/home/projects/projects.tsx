import { MoreProjects } from "./more-projects";
import { ProjectCard } from "./project-card";
import { ProjectGrid } from "./project-grid";
import { projects } from "./projects-data";
import { TechSprite } from "./tech-sprite";
import "./projects.css";

export function Projects() {
  return (
    <section className="ps-sec" data-reveal id="projects">
      <header className="ps-head">
        <h2>Projects</h2>
      </header>
      <div className="ps-body">
        <p className="ps-lead">
          Tools I wanted for myself and built after hours. The bars show which ones I&apos;m working
          on now.
        </p>
        <TechSprite tools={projects.flatMap((project) => project.stack)} />
        <ProjectGrid>
          {projects.map((project) => (
            <ProjectCard key={project.slug} project={project} />
          ))}
        </ProjectGrid>
        <MoreProjects offset={projects.length} />
      </div>
    </section>
  );
}
