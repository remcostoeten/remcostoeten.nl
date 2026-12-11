import type { CaptureModeName } from "./capture-data";

type Props = {
  name: CaptureModeName | "Copied";
};

function IconBody({ name }: Props) {
  if (name === "Region") {
    return (
      <>
        <path d="M2 5V2h3M11 2h3v3M14 11v3h-3M5 14H2v-3" />
        <rect height="5" rx="0.5" width="5" x="5.5" y="5.5" />
      </>
    );
  }
  if (name === "Window") {
    return (
      <>
        <rect height="10" rx="1.5" width="12" x="2" y="3" />
        <path d="M2 6h12" />
        <path d="M4.25 4.5h.01M6 4.5h.01" />
      </>
    );
  }
  if (name === "Screen") {
    return (
      <>
        <rect height="7" rx="1" width="6" x="1.5" y="3" />
        <rect height="7" rx="1" width="6" x="8.5" y="3" />
        <path d="M4.5 13h7" />
      </>
    );
  }
  return <path d="m3.5 8.5 3 3 6-7" />;
}

export function ModeIcon({ name }: Props) {
  return (
    <svg
      aria-hidden="true"
      fill="none"
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth="1.25"
      viewBox="0 0 16 16"
    >
      <IconBody name={name} />
    </svg>
  );
}
