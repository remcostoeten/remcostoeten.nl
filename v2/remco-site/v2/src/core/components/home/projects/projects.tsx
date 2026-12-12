import { RevealSection } from "@/core/components/ui/reveal-section";
import { MoreProjects } from "./more-projects";
import { ProjectSlices } from "./project-slices";
import { projects } from "./projects-data";
import "./projects.css";

export function Projects() {
  return (
    <RevealSection className="ps-sec" id="projects">
      <header className="ps-head">
        <h2>Projects</h2>
      </header>
      <div className="ps-body">
        <p className="ps-lead">Tools I wanted for myself and built after hours.</p>
        <ProjectSlices />
        <MoreProjects offset={projects.length} />
      </div>
    </RevealSection>
  );
}
