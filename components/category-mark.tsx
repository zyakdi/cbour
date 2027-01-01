import { CATEGORY_LABEL, type Category } from "@/lib/labels";

export const CATEGORY_COLOR: Record<Category, string> = {
  leak: "var(--leak)",
  safety: "var(--safety)",
  works: "var(--works)",
  other: "var(--other)",
};

export function CategoryMark({ category }: { category: Category }) {
  return (
    <span
      className="inline-flex items-center gap-1.5 font-semibold"
      style={{ color: CATEGORY_COLOR[category] }}
    >
      <span aria-hidden className="size-2 rounded-full bg-current" />
      {CATEGORY_LABEL[category]}
    </span>
  );
}
