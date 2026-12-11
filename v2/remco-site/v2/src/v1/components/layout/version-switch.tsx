export function VersionSwitch() {
  return (
    <div
      role="group"
      aria-label="Design version"
      className="absolute right-4 top-0 flex items-center gap-1.5 font-mono text-xs text-muted-foreground md:right-5"
    >
      <span aria-current="true" className="text-foreground">
        v1
      </span>
      <span aria-hidden="true" className="text-border">
        /
      </span>
      <a
        href="/"
        title="Back to the current design"
        className="rounded-sm transition-colors hover:text-foreground focus-visible:bg-muted focus-visible:text-foreground focus-visible:outline-none"
      >
        v2
      </a>
    </div>
  );
}
