import { Intro } from "@/v1/components/home/hero";
import { WorkExperienceSection } from "@/v1/components/home/work-experience-section";
import { ActivitySection } from "@/v1/components/landing/activity/section";
import { ResourcesSection } from "@/v1/components/packages/resources-section";
import { Section } from "@/v1/components/ui/section";
import { TechStackSkeleton } from "@/v1/components/ui/skeletons/section-skeletons";
import nextDynamic from "next/dynamic";
import { ProjectsView } from "../projects";

const TechStackCloud = nextDynamic(
  () =>
    import("@/v1/components/landing/tech-stack-cloud").then((m) => ({
      default: m.TechStackCloud,
    })),
  { loading: () => <TechStackSkeleton /> },
);

export function HomeView() {
  return (
    <div className="space-y-6">
      <Intro />

      <div className="space-y-4">
        <Section animatedStripes title="Tech Stack" noHeaderMargin className="!mb-0 border-b-0">
          <div className="pt-4 space-y-4">
            <p className="text-sm text-muted-foreground/80 leading-relaxed font-mono tracking-tight px-4 md:px-5">
              These are the tools I know best, but I'm not tied to them. I've also been exploring
              lower-level languages like Go and newer frameworks such as ElysiaJS.
            </p>
            <TechStackCloud />
          </div>
        </Section>

        <WorkExperienceSection />
        <ProjectsView />
        <ResourcesSection />
        <ActivitySection />
      </div>
    </div>
  );
}
