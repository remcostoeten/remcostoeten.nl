import type { ComponentType, SVGProps } from "react";
import type { IsoDate, ToolCategory } from "@/types/semantics";

type TToolIcon = ComponentType<SVGProps<SVGSVGElement> & { size?: number }>;

export type TToolDefinition = {
  slug: string;
  name: string;
  description: string;
  updatedAt: IsoDate;
  category: ToolCategory;
  icon: TToolIcon;
  keywords: readonly string[];
};
