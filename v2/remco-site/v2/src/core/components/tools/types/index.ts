import type { ComponentType, SVGProps } from "react";
import type { IsoDate, ToolCategory } from "@/types/semantics";

export type TToolCategory = ToolCategory;

export type TToolStatus = "available";

export type TToolIcon = ComponentType<SVGProps<SVGSVGElement> & { size?: number }>;

export type TToolDefinition = {
  slug: string;
  name: string;
  description: string;
  updatedAt: IsoDate;
  category: TToolCategory;
  icon: TToolIcon;
  status: TToolStatus;
  keywords: readonly string[];
};
