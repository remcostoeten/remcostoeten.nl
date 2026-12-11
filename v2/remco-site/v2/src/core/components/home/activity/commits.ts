type Commit = {
  repo: string;
  message: string;
  when: string;
};

export const commits: readonly Commit[] = [
  {
    repo: "dora",
    message: "ci(live-db): turn off Valkey snapshots during the live tests",
    when: "Dec 7",
  },
  {
    repo: "dora",
    message: "chore(scripts): use --no-bundle in desktop:build:run via desktop:build:bin",
    when: "Dec 7",
  },
  {
    repo: "analytics",
    message: "docs(privacy): add the privacy page guide and changelog post",
    when: "Dec 6",
  },
  {
    repo: "analytics",
    message: "fix(sdk): bound the SvelteKit group match so route ids cannot backtrack",
    when: "Dec 6",
  },
  {
    repo: "skriuw",
    message: "feat(workspace): add an update-ready indicator prototype",
    when: "Dec 6",
  },
];

export const lastTrack = {
  name: "Zij",
  artist: "Martin Morero",
  url: "https://open.spotify.com/search/Martin%20Morero%20Zij",
} as const;
