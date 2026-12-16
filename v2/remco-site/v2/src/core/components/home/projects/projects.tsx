import { RevealSection } from "@/core/components/ui/reveal-section";
import { MoreProjects } from "./more-projects";
import { projects } from "./projects-data";
import { ProjectTiles } from "./tiles/project-tiles";
import "./projects.css";

export function Projects() {
  return (
    <RevealSection className="ps-sec" id="projects">
      <header className="ps-head">
        <h2>Projects</h2>
        <span className="ps-meta">Built after hours</span>
      </header>
      <ProjectTiles />
      <div className="border-t border-(--color-border-subtle) px-6 pb-6">
        <MoreProjects offset={projects.length} />
      </div>
    </RevealSection>
  );
}
