import type { ComponentType } from "react";
import type { IllustrationProps } from "@/core/components/packages/empty-state/illustrations";

type GpuiVariant =
  | "Inbox"
  | "Cart"
  | "Places"
  | "Members"
  | "Photos"
  | "Domains"
  | "Recordings"
  | "Invoices"
  | "Integrations"
  | "Bookmarks"
  | "Backups";

export type EmptyState = {
  name:
    | "cart"
    | "releases"
    | "photos"
    | "notifications"
    | "recordings"
    | "secrets"
    | "places"
    | "backups"
    | GpuiVariant;
  title: string;
  description: string;
  Illustration: ComponentType<IllustrationProps>;
};

export type EmptyStateName = EmptyState["name"];
