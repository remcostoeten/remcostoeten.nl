import { TOOL_CATEGORY_LABELS } from "../constants/tools";
import type { TToolCategory } from "../types";

type Props = {
  category: TToolCategory;
};

export function ToolCategoryBadge({ category }: Props) {
  return <span className="tag font-normal">{TOOL_CATEGORY_LABELS[category]}</span>;
}
