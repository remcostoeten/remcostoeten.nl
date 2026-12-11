import type { InputHTMLAttributes, Ref } from "react";
import { cn } from "@/core/components/tools/shared/cn";

type Props = InputHTMLAttributes<HTMLInputElement> & {
  ref?: Ref<HTMLInputElement>;
};

export function Input({ className, ref, ...props }: Props) {
  return (
    <input
      className={cn(
        "flex h-9 w-full rounded-sm border border-(--color-border-subtle) bg-(--color-project-card-inner) px-3 py-2 text-sm text-foreground outline-none transition-colors duration-150 placeholder:text-muted-foreground hover:border-foreground/20 focus-visible:border-foreground/45 disabled:cursor-not-allowed disabled:opacity-50 file:border-0 file:bg-transparent file:text-sm file:font-medium",
        className,
      )}
      ref={ref}
      {...props}
    />
  );
}
