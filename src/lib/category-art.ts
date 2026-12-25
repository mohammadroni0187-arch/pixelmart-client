/**
 * Deterministic, category-based cover art for product cards.
 *
 * The products API's optional `image` thumbnail, when present and loadable,
 * is shown by `ProductImage`. Products without an image fall back to a
 * typographic "cover" derived from the product's real category. The same
 * category always maps to the same gradient, which keeps the grid visually
 * consistent. Homepage cards may pass a product seed to pick from a broader
 * set of brand-aligned dashboard palettes, so two listings in the same
 * category still read as distinct pieces of work.
 */

const COVERS = [
  "from-violet-500 via-violet-500 to-indigo-600",
  "from-fuchsia-500 via-pink-500 to-rose-600",
  "from-sky-500 via-cyan-500 to-teal-500",
  "from-amber-400 via-orange-500 to-orange-600",
  "from-emerald-400 via-teal-500 to-emerald-700",
  "from-purple-500 via-fuchsia-500 to-purple-700",
] as const;

const SEEDED_COVERS = [
  "from-slate-900 via-indigo-800 to-violet-700",
  "from-indigo-600 via-violet-600 to-fuchsia-500",
  "from-sky-600 via-blue-600 to-indigo-700",
  "from-violet-600 via-purple-600 to-fuchsia-600",
  "from-blue-700 via-indigo-700 to-purple-700",
  "from-[#111a44] via-[#332b8f] to-[#7c3aed]",
] as const;

export interface CategoryArt {
  /** Tailwind gradient classes for the cover background. */
  gradient: string;
  /** Uppercase first letter of the category (watermark). */
  initial: string;
  /** Normalized category label shown on the cover. */
  label: string;
}

function hashLabel(value: string): number {
  let hash = 0;
  for (let index = 0; index < value.length; index++) {
    hash = (hash * 31 + value.charCodeAt(index)) >>> 0;
  }
  return hash;
}

export function categoryArt(category: string, seed?: string): CategoryArt {
  const label = category.trim() || "Uncategorized";
  const palette = SEEDED_COVERS;
  const covers = seed ? palette : COVERS;
  const hash = hashLabel(seed ? `${seed}::${label}` : label);

  return {
    gradient: `bg-linear-to-br ${covers[hash % covers.length]}`,
    initial: label.charAt(0).toUpperCase(),
    label,
  };
}
