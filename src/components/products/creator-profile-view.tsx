"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowLeft, BadgeCheck, Package } from "lucide-react";

import { MotionReveal } from "@/components/home/motion-reveal";
import { ProductCard } from "@/components/products/product-card";
import { UserAvatar } from "@/components/ui/user-avatar";
import { fetchCreatorProfile, type CreatorProfile } from "@/lib/creators";
import { isAbortError, type Product } from "@/lib/products";

type State =
  | { status: "loading" }
  | { status: "error"; message: string }
  | { status: "ready"; creator: CreatorProfile; products: Product[] };

export function CreatorProfileView({ id }: { id: string }) {
  const [state, setState] = useState<State>({ status: "loading" });

  useEffect(() => {
    const controller = new AbortController();
    let active = true;
    fetchCreatorProfile(id, controller.signal)
      .then((data) => {
        if (active) setState({ status: "ready", ...data });
      })
      .catch((cause: unknown) => {
        if (active && !isAbortError(cause)) {
          setState({
            status: "error",
            message: cause instanceof Error ? cause.message : "Creator profile could not be loaded.",
          });
        }
      });
    return () => {
      active = false;
      controller.abort();
    };
  }, [id]);

  if (state.status === "loading") {
    return <main className="mx-auto max-w-7xl px-4 py-14 text-center text-muted-foreground">Loading creator profile…</main>;
  }
  if (state.status === "error") {
    return (
      <main className="mx-auto max-w-7xl px-4 py-14 text-center">
        <p role="alert" className="text-destructive">{state.message}</p>
        <Link href="/" className="mt-4 inline-block text-sm font-medium underline">Back to PixelMart</Link>
      </main>
    );
  }

  const { creator, products } = state;
  return (
    <main className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <Link href="/#creators" className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground">
        <ArrowLeft aria-hidden="true" className="size-4" />
        Featured creators
      </Link>
      <MotionReveal className="mt-7 rounded-3xl border bg-card p-6 sm:p-8">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
          <UserAvatar name={creator.name} image={creator.image} decorative className="size-20 text-2xl" />
          <div>
            <h1 className="flex items-center gap-2 text-3xl font-semibold tracking-tight">
              {creator.name}
              {creator.verified && <BadgeCheck aria-label="Verified creator" className="size-5 text-emerald-500" />}
            </h1>
            <p className="mt-2 flex items-center gap-2 text-sm text-muted-foreground">
              <Package aria-hidden="true" className="size-4" />
              {creator.publishedProductCount} published {creator.publishedProductCount === 1 ? "product" : "products"}
            </p>
            {creator.bio && <p className="mt-4 max-w-2xl whitespace-pre-line leading-7 text-muted-foreground">{creator.bio}</p>}
          </div>
        </div>
      </MotionReveal>

      <section aria-labelledby="creator-products-heading" className="mt-10">
        <h2 id="creator-products-heading" className="mb-5 text-2xl font-semibold tracking-tight">Published products</h2>
        {products.length === 0 ? (
          <p className="rounded-2xl border bg-muted/20 p-8 text-center text-sm text-muted-foreground">This creator has no currently published products.</p>
        ) : (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {products.map((product) => (
              <MotionReveal key={product._id} hover>
                <ProductCard product={product} />
              </MotionReveal>
            ))}
          </div>
        )}
      </section>
    </main>
  );
}
