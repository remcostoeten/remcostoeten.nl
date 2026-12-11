export type EmptyStateName = "organizations" | "projects" | "records" | "calendar";

export type EmptyState = {
  name: EmptyStateName;
  markup: string;
};
