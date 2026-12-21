/**
 * Deterministic, category-based cover art for product cards.
 *
 * The products API's optional `image` thumbnail, when present and loadable,
 * is shown by `ProductImage`. Products without an image fall back to a
 * typographic "cover" derived from the product's real category. The same
 * category always maps to the same gradient, which keeps the grid visually
 * consistent.
 */

const COVERS = [
  "from-violet-500 via-violet-500 to-indigo-600",
  "from-fuchsia-500 via-pink-500 to-rose-600",
  "from-sky-500 via-cyan-500 to-teal-500",
  "from-amber-400 via-orange-500 to-orange-600",
  "from-emerald-400 via-teal-500 to-emerald-700",
  "from-purple-500 via-fuchsia-500 to-purple-700",
] as const;

export interface CategoryArt {
  /** Tailwind gradient classes for the cover background. */
  gradient: string;
  /** Uppercase first letter of the category (watermark). */
  initial: string;
  /** Normalized category label shown on the cover. */
  label: string;
}

export function categoryArt(category: string): CategoryArt {
  const label = category.trim() || "Uncategorized";

  let hash = 0;
  for (let index = 0; index < label.length; index++) {
    hash = (hash * 31 + label.charCodeAt(index)) >>> 0;
  }

  return {
    gradient: `bg-linear-to-br ${COVERS[hash % COVERS.length]}`,
    initial: label.charAt(0).toUpperCase(),
    label,
  };
}
