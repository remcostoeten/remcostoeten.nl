import type { ProjectWidget } from "./projects-data";

type Props = {
  widget: ProjectWidget;
};

const heights: Record<ProjectWidget, number> = {
  analytics: 279,
  capture: 335,
};

export function ShotPoster({ widget }: Props) {
  return <div aria-hidden="true" className="pj-shot-ph" style={{ minHeight: heights[widget] }} />;
}
