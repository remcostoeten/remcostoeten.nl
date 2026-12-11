import type { ReactNode } from "react";
import type { ComponentType } from "react";
import type { AnimatedIconProps } from "@/v1/components/animated-icons/icon-frame";

interface SectionProps {
  children: ReactNode;
  title?: string;
  icon?: ComponentType<AnimatedIconProps>;
  className?: string;

  headerAction?: ReactNode;
  noPadding?: boolean;
  contentPadding?: boolean;
  noHeaderMargin?: boolean;
  animatedStripes?: boolean;
}

/**
 * Bordered section component for consistent layout
 * Inspired by chanhdai.com design pattern
 */
/** Standard horizontal padding class for consistent site-wide spacing */
export const SECTION_PADDING = "px-0";

export function Section({
  title,
  children,
  className = "",
  headerAction,
  noPadding = false,
  contentPadding = true,
  noHeaderMargin = false,
  animatedStripes = false,
}: SectionProps) {
  return (
    <section className={`relative ${className}`}>
      {title && (
        <div
          className={`full-width-header ${noHeaderMargin ? "!mb-0" : ""} ${animatedStripes ? "animate-pattern-flow" : ""}`.trim()}
        >
          <div className="header-content-container flex items-center justify-between header-content-container--with-padding">
            <h2 className="text-sm font-medium text-muted-foreground flex items-center gap-2">
              {title}
            </h2>
            {headerAction && <div className="flex items-center gap-2">{headerAction}</div>}
          </div>
        </div>
      )}
      <div className={contentPadding && !noPadding ? SECTION_PADDING : ""}>{children}</div>
    </section>
  );
}

/**
 * Sub-section for nested content within a Section
 */
export function SubSection({
  children,
  title,
  icon: Icon,
  className = "",
}: {
  children: ReactNode;
  title?: string;
  icon?: ComponentType<AnimatedIconProps>;
  className?: string;
}) {
  return (
    <div className={`rounded-none border border-border/30 bg-background/50 ${className}`}>
      {title && (
        <div className="flex items-center gap-2 px-3 py-2 border-b border-border/30">
          {Icon && <Icon className="size-3.5 text-muted-foreground" />}
          <span className="text-xs font-medium text-muted-foreground">{title}</span>
        </div>
      )}
      <div className="p-3">{children}</div>
    </div>
  );
}

/**
 * Timeline item for activity feeds
 */
export function TimelineItem({
  children,
  icon: Icon,
  title,
  indicator,
  className = "",
}: {
  children: ReactNode;
  icon?: ComponentType<AnimatedIconProps>;
  title: string;
  indicator?: ReactNode;
  className?: string;
}) {
  return (
    <div className={`relative pl-7 pb-4 last:pb-0 ${className}`}>
      <div className="absolute left-[11px] top-6 bottom-0 w-px bg-border/50 last:hidden" />

      <div className="absolute left-0 top-0.5 flex size-6 items-center justify-center rounded-md bg-muted/80 border border-border/50">
        {Icon && <Icon className="size-3.5 text-muted-foreground" />}
      </div>

      <div className="min-w-0">
        <div className="flex items-center gap-2 mb-1">
          <h4 className="text-sm font-medium text-foreground truncate">{title}</h4>
          {indicator}
        </div>
        <div className="text-sm text-muted-foreground">{children}</div>
      </div>
    </div>
  );
}
