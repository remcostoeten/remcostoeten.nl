"use client";

import { cn } from "@/v1/shared/lib/cn";
import { AnimatedPlusIcon } from "@/v1/components/animated-icons/icons/plus";
import * as m from "motion/react-m";
import { useMotionValueEvent, useScroll, useSpring, useTransform } from "motion/react";
import { useState, useRef } from "react";
import {
  SiReact,
  SiTypescript,
  SiNextdotjs,
  SiNodedotjs,
  SiPostgresql,
  SiTailwindcss,
  SiDocker,
  SiGithubactions,
  SiBun,
  SiHono,
  SiTurso,
} from "react-icons/si";

type TechItem = {
  name: string;
  label: string;
  Icon: React.ComponentType<{ className?: string }> | React.ComponentType<{ className?: string }>[];
};

const LOGOS: TechItem[] = [
  { name: "react", label: "React", Icon: SiReact },
  { name: "next", label: "Next.js", Icon: SiNextdotjs },
  { name: "bun", label: "Bun", Icon: SiBun },
  { name: "typescript", label: "TypeScript", Icon: SiTypescript },
  { name: "styling", label: "CSS / Tailwind", Icon: [SiTailwindcss] },
  { name: "node-hono", label: "Node.js / Hono", Icon: [SiNodedotjs, SiHono] },
  {
    name: "postgres-libsql",
    label: "Postgres / LibSQL",
    Icon: [SiPostgresql, SiTurso],
  },
  {
    name: "tools",
    label: "Docker / CI/CD",
    Icon: [SiDocker, SiGithubactions],
  },
];

const CARD_STYLES = [
  {
    className: "relative border-r border-b bg-secondary dark:bg-secondary/30",
    decorators: (
      <GridPlus className="-right-[12.5px] -bottom-[12.5px] absolute z-10 size-6 text-muted-foreground/50" />
    ),
  },
  {
    className: "border-b md:border-r",
    decorators: null,
  },
  {
    className: "relative border-r border-b md:bg-secondary dark:md:bg-secondary/30",
    decorators: (
      <>
        <GridPlus className="-right-[12.5px] -bottom-[12.5px] absolute z-10 size-6 text-muted-foreground/50" />
        <GridPlus className="-bottom-[12.5px] -left-[12.5px] absolute z-10 hidden size-6 md:block text-muted-foreground/50" />
      </>
    ),
  },
  {
    className:
      "relative border-b bg-secondary md:bg-background dark:bg-secondary/30 md:dark:bg-background",
    decorators: null,
  },
  {
    className:
      "relative border-r border-b bg-secondary md:border-b-0 md:bg-background dark:bg-secondary/30 md:dark:bg-background",
    decorators: (
      <GridPlus className="-right-[12.5px] -bottom-[12.5px] md:-left-[12.5px] absolute z-10 size-6 md:hidden text-muted-foreground/50" />
    ),
  },
  {
    className:
      "border-b bg-background md:border-r md:border-b-0 md:bg-secondary dark:md:bg-secondary/30",
    decorators: null,
  },
  {
    className: "border-r border-b md:border-b-0",
    decorators: null,
  },
  {
    className: "bg-secondary dark:bg-secondary/30 border-b md:border-b-0",
    decorators: null,
  },
];

function GridPlus({ className }: { className: string }) {
  return (
    <span
      className={cn("z-10 flex items-center justify-center text-muted-foreground/50", className)}
      aria-hidden="true"
    >
      <AnimatedPlusIcon className="size-full" strokeWidth={1} />
    </span>
  );
}

const BRACKET_CORNERS = [
  "left-3 top-3",
  "right-3 top-3 rotate-90",
  "bottom-3 right-3 rotate-180",
  "bottom-3 left-3 -rotate-90",
];

function HoverBrackets() {
  return (
    <>
      {BRACKET_CORNERS.map((corner) => (
        <svg
          key={corner}
          className={cn("pointer-events-none absolute size-2.5 overflow-visible", corner)}
          viewBox="0 0 10 10"
          fill="none"
          aria-hidden="true"
        >
          <path
            d="M0.5 10 V0.5 H10"
            pathLength={1}
            className="stroke-foreground/30 [stroke-dasharray:1] [stroke-dashoffset:1] transition-[stroke-dashoffset] duration-300 ease-out group-hover:[stroke-dashoffset:0] motion-reduce:transition-none"
            strokeWidth={1}
          />
        </svg>
      ))}
    </>
  );
}

type TechStackCloudProps = React.ComponentProps<"div">;

export function TechStackCloud({ className, ...props }: TechStackCloudProps) {
  return (
    <div className={cn("relative grid grid-cols-2 md:grid-cols-4", className)} {...props}>
      <div className="-translate-x-1/2 -top-px pointer-events-none absolute left-1/2 w-dvw border-t" />

      {LOGOS.map(function (logo, i) {
        const style = CARD_STYLES[i] || {
          className: "border-r border-b",
          decorators: null,
        };
        return (
          <TechCard key={logo.name} logo={logo} className={style.className}>
            {style.decorators}
          </TechCard>
        );
      })}

      <div className="-translate-x-1/2 -bottom-px pointer-events-none absolute left-1/2 w-dvw border-b" />
    </div>
  );
}

type TechCardProps = React.ComponentProps<"div"> & {
  logo: TechItem;
};

function TechCard({ logo, className, children, ...props }: TechCardProps) {
  const Icons = Array.isArray(logo.Icon) ? logo.Icon : [logo.Icon];
  const containerRef = useRef<HTMLDivElement>(null);
  const [index, setIndex] = useState(0);

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start end", "end start"],
  });

  const { scrollY } = useScroll();

  const rawRotation = useTransform([scrollYProgress, scrollY], ([p, y]: number[]) => {
    if (y < 50) return 0;

    const range = 0.2;
    const start = 0.4;

    const progress = Math.min(Math.max((p - start) / range, 0), 1);
    return progress * (Icons.length - 1) * 180;
  });

  const steppedRotation = useTransform(rawRotation, (v) => Math.round(v / 180) * 180);

  const rotationX = useSpring(steppedRotation, {
    stiffness: 222,
    damping: 45,
  });

  useMotionValueEvent(rotationX, "change", (latest) => {
    const newIndex = Math.floor((latest + 90) / 180) % Icons.length;
    if (newIndex !== index) {
      setIndex(newIndex);
    }
  });

  const ActiveIcon = Icons[index];

  return (
    <div
      ref={containerRef}
      className={cn(
        "flex items-center justify-center bg-background px-4 py-8 md:p-8 relative group min-h-[120px]",
        className,
      )}
      {...props}
    >
      <div className="relative flex flex-col items-center gap-2 h-16 justify-end">
        <div
          className="rounded-sm p-1 -m-1 relative h-10 w-10 flex items-center justify-center mb-1"
          style={{ perspective: "1000px" }}
        >
          <m.div
            style={{ rotateX: rotationX }}
            className="w-full h-full flex items-center justify-center"
          >
            <div
              className="w-full h-full relative"
              style={{
                transform: index % 2 === 1 ? "rotateX(180deg)" : "none",
              }}
            >
              <ActiveIcon
                className="w-8 h-8 md:w-10 md:h-10 text-foreground/60 group-hover:text-foreground transition-colors duration-200"
                aria-hidden="true"
              />
            </div>
          </m.div>
        </div>

        <div className="text-[10px] font-medium text-muted-foreground whitespace-nowrap text-center h-4">
          {logo.label}
        </div>
      </div>

      <HoverBrackets />
      {children}
    </div>
  );
}
