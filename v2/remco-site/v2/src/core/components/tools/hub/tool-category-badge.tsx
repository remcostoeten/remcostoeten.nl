import { TOOL_CATEGORY_LABELS } from "../constants/tools";
import type { ToolCategory } from "@/types/semantics";

type Props = {
  category: ToolCategory;
};

export function ToolCategoryBadge({ category }: Props) {
  return <span className="tag font-normal">{TOOL_CATEGORY_LABELS[category]}</span>;
}
