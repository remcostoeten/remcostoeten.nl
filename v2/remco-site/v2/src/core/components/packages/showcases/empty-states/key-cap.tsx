type Props = {
  children: string;
};

export function KeyCap({ children }: Props) {
  return (
    <kbd className="inline-grid h-[18px] min-w-[18px] place-items-center rounded-[3px] bg-foreground/8 px-1 font-mono text-[10px] text-muted-foreground max-sm:hidden pointer-coarse:hidden">
      {children}
    </kbd>
  );
}
