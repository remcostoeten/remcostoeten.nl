import { featuredProjects, otherProjects } from "@/v1/data/projects";
import { ProjectShowcaseClient } from "./project-showcase-client";

type Props = {
  visibleRowCount?: number;
};

export function ProjectShowcase({ visibleRowCount = 6 }: Props) {
  return (
    <ProjectShowcaseClient
      visibleRowCount={visibleRowCount}
      featured={featuredProjects}
      other={otherProjects}
    />
  );
}
