"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { Loader2, Search, Sparkles } from "lucide-react";

/**
 * Search box rendered inside the home hero.
 *
 * Submitting navigates to `/products?q=…`, where the Explore page runs the
 * query against the API — no request is made from here, so the box works
 * even when the backend is slow and the URL stays shareable.
 */
export function HeroSearch() {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const trimmed = query.trim();
    setSubmitting(true);
    router.push(trimmed ? `/products?q=${encodeURIComponent(trimmed)}` : "/products");
    // The router keeps navigating after this component unmounts; clearing the
    // flag synchronously avoids a stale spinner if navigation is slow.
    setSubmitting(false);
  };

  return (
    <form
      onSubmit={handleSubmit}
      role="search"
      aria-label="Search the marketplace"
      className="mt-5 w-full max-w-lg"
    >
      <label htmlFor="hero-search" className="sr-only">
        Search products
      </label>

      <div className="flex items-center gap-1.5 rounded-full border border-white/15 bg-white/[0.07] p-1.5 pl-4 shadow-[0_20px_45px_-28px_rgba(0,0,0,0.9)] backdrop-blur-xl transition-colors duration-200 focus-within:border-violet-300/60 focus-within:bg-white/[0.11]">
        <Search aria-hidden="true" className="size-4 shrink-0 text-white/50" />
        <input
          id="hero-search"
          name="q"
          type="search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Search templates, graphics, code…"
          maxLength={100}
          autoComplete="off"
          className="h-9 w-full min-w-0 bg-transparent text-sm text-white placeholder:text-white/45 focus:outline-none"
        />
        <button
          type="submit"
          disabled={submitting}
          className="inline-flex h-9 shrink-0 items-center gap-1.5 rounded-full bg-linear-to-r from-violet-500 to-indigo-500 px-4 text-xs font-semibold text-white shadow-[0_10px_24px_-12px_rgba(124,58,237,0.9)] transition-all duration-200 hover:from-violet-400 hover:to-indigo-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/80 focus-visible:ring-offset-2 focus-visible:ring-offset-[#0a0f2c] disabled:opacity-60 sm:px-5 sm:text-sm"
        >
          {submitting ? (
            <Loader2 aria-hidden="true" className="size-3.5 animate-spin" />
          ) : (
            <Sparkles aria-hidden="true" className="size-3.5" />
          )}
          Search
        </button>
      </div>
    </form>
  );
}
