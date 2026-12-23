"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { Loader2, Search, Sparkles } from "lucide-react";

import { Button } from "@/components/ui/button";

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
      className="mt-8 w-80 max-w-md"
    >
      <label htmlFor="hero-search" className="sr-only">
        Search products
      </label>

      <div className="flex items-center gap-2 rounded-2xl border border-white/15 bg-white/10 p-1.5 pl-4 backdrop-blur focus-within:border-white/35 focus-within:bg-white/15">
        <Search aria-hidden="true" className="size-4.5 shrink-0 text-white/50" />
        <input
          id="hero-search"
          name="q"
          type="search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Search templates, graphics, source code…"
          maxLength={100}
          autoComplete="off"
          className="h-10 w-full min-w-0 bg-transparent text-sm text-white placeholder:text-white/40 focus:outline-none"
        />
        <Button
          type="submit"
          size="sm"
          disabled={submitting}
          className="h-10 shrink-0 gap-1.5 rounded-xl bg-indigo-300 px-4 text-indigo-950 text-sm font-semibold hover:bg-indigo-200"
        >
          {submitting ? (
            <Loader2 aria-hidden="true" className="size-4 animate-spin" />
          ) : (
            <Sparkles aria-hidden="true" className="size-4" />
          )}
          Search
        </Button>
      </div>

      <p className="mt-3 pl-1 text-xs text-white/45">
        Try “resume”, “illustration”, “dashboard” or browse by category on the
        Explore page.
      </p>
    </form>
  );
}
