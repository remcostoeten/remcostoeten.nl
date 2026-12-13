import { cn } from "@/core/components/packages/cn";

type Props = {
  status: "Copied" | "Copy failed" | null;
};

const stem = "Cop";
const idle = "Copy code";
const labels = [idle, "Copied", "Copy failed"] as const;

/**
 * @name CopyLabel
 * @description Copy label that keeps the letters "Cop" in place and rolls the rest over to the copy status.
 * @example
 * <CopyLabel status={status} />
 */
export function CopyLabel({ status }: Props) {
  const shown = status ?? idle;
  return (
    <span className="relative flex">
      <span aria-live="polite" className="sr-only">
        {shown}
      </span>
      <span aria-hidden="true">{stem}</span>
      <span aria-hidden="true" className="grid">
        {labels.map((label) => {
          const isShown = label === shown;
          return (
            <span className="col-start-1 row-start-1 flex whitespace-pre" key={label}>
              {label
                .slice(stem.length)
                .split("")
                .map((letter, index) => (
                  <span
                    className={cn(
                      "transition-[translate,opacity,filter] ease-(--ease-out-quint)",
                      isShown ? "duration-400" : "opacity-0 blur-[2px] duration-200",
                      !isShown && (label === idle ? "-translate-y-2" : "translate-y-2"),
                    )}
                    key={index}
                    style={{ transitionDelay: `${index * 25 + (isShown ? 60 : 0)}ms` }}
                  >
                    {letter}
                  </span>
                ))}
            </span>
          );
        })}
      </span>
    </span>
  );
}
