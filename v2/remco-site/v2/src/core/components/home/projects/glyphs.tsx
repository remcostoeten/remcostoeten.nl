export function GithubGlyph() {
  return (
    <svg
      aria-hidden="true"
      className="size-3.5 shrink-0 overflow-visible"
      fill="none"
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth="1.9"
      viewBox="0 0 24 24"
    >
      <path d="M15 22v-4a4.8 4.8 0 0 0-1-3.5c3 0 6-2 6-5.5.08-1.25-.27-2.48-1-3.5.28-1.15.28-2.35 0-3.5 0 0-1 0-3 1.5-2.64-.5-5.36-.5-8 0C6 2 5 2 5 2c-.3 1.15-.3 2.35 0 3.5A5.4 5.4 0 0 0 4 9c0 3.5 3 5.5 6 5.5-.39.49-.68 1.05-.85 1.65-.17.6-.22 1.23-.15 1.85v4" />
      <path
        className="origin-[9px_18px] [transform-box:view-box] group-hover/glyph:animate-[glyph-wag_0.6s_ease-in-out] group-focus-visible/glyph:animate-[glyph-wag_0.6s_ease-in-out]"
        d="M9 18c-4.51 2-5-2-7-2"
      />
    </svg>
  );
}

export function GlobeGlyph() {
  return (
    <svg
      aria-hidden="true"
      className="size-3.5 shrink-0 overflow-visible"
      fill="none"
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth="1.25"
      viewBox="0 0 16 16"
    >
      <circle cx="8" cy="8" r="6.25" />
      <path d="M1.75 8h12.5" />
      <ellipse
        className="origin-center [transform-box:fill-box] group-hover/glyph:animate-[glyph-turn_0.8s_ease-in-out] group-focus-visible/glyph:animate-[glyph-turn_0.8s_ease-in-out]"
        cx="8"
        cy="8"
        rx="2.75"
        ry="6.25"
      />
    </svg>
  );
}

type Props = {
  kind: "github" | "web";
};

export function RowIcon({ kind }: Props) {
  return (
    <svg
      aria-hidden="true"
      fill="none"
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth="1.75"
      viewBox="0 0 24 24"
    >
      {kind === "github" ? (
        <>
          <path d="M15 22v-4a4.8 4.8 0 0 0-1-3.5c3 0 6-2 6-5.5.08-1.25-.27-2.48-1-3.5.28-1.15.28-2.35 0-3.5 0 0-1 0-3 1.5-2.64-.5-5.36-.5-8 0C6 2 5 2 5 2c-.3 1.15-.3 2.35 0 3.5A5.4 5.4 0 0 0 4 9c0 3.5 3 5.5 6 5.5-.39.49-.68 1.05-.85 1.65-.17.6-.22 1.23-.15 1.85v4" />
          <path d="M9 18c-4.51 2-5-2-7-2" />
        </>
      ) : (
        <>
          <circle cx="12" cy="12" r="9" />
          <path d="M3 12h18" />
          <ellipse cx="12" cy="12" rx="4" ry="9" />
        </>
      )}
    </svg>
  );
}
