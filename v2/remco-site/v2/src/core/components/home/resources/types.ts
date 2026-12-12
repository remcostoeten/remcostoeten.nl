import type { ComponentType } from "react";
import type { IllustrationProps } from "@/core/components/packages/empty-state/illustrations";

type MarkupState = {
  name: "organizations" | "projects" | "records" | "calendar";
  markup: string;
};

type IllustratedState = {
  name:
    | "messages"
    | "filters"
    | "access-tokens"
    | "deployments"
    | "notifications"
    | "query"
    | "credentials"
    | "releases"
    | "mail"
    | "workspace-search"
    | "secrets"
    | "pipeline";
  title: string;
  description: string;
  Illustration: ComponentType<IllustrationProps>;
};

export type EmptyState = MarkupState | IllustratedState;

export type EmptyStateName = EmptyState["name"];
