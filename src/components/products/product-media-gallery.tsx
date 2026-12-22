"use client";

import { useState } from "react";

import { ProductImage } from "@/components/products/product-image";
import { isValidImageUrl } from "@/lib/images";
import { cn } from "@/lib/utils";

export interface ProductMediaGalleryProps {
  title: string;
  category: string;
  image?: string | null;
  previewImages?: string[];
}

/**
 * Product cover image with optional selectable `previewImages` gallery.
 * Falls back cleanly to `ProductImage`'s deterministic category cover when no
 * valid thumbnail or preview images exist.
 */
export function ProductMediaGallery({
  title,
  category,
  image,
  previewImages,
}: ProductMediaGalleryProps) {
  const validMain =
    typeof image === "string" && isValidImageUrl(image) ? image : null;

  const validPreviews = Array.isArray(previewImages)
    ? previewImages.filter((url) => isValidImageUrl(url))
    : [];

  const gallery = Array.from(
    new Set([
      ...(validMain ? [validMain] : []),
      ...validPreviews,
    ])
  );

  const [selectedUrl, setSelectedUrl] = useState<string | null>(null);

  const activeImage =
    selectedUrl && gallery.includes(selectedUrl)
      ? selectedUrl
      : (gallery[0] ?? null);

  return (
    <div className="space-y-3">
      <ProductImage
        image={activeImage}
        category={category}
        alt={`${title} preview`}
        className="aspect-16/10 w-full rounded-2xl border shadow-sm"
        patternClassName="[background-size:16px_16px]"
        initialClassName="-right-6 -bottom-10 text-[10rem] leading-none font-black text-white/25 select-none sm:text-[12rem]"
        labelClassName="absolute bottom-4 left-4 rounded-full bg-black/30 px-3 py-1.5 text-xs font-medium text-white backdrop-blur-sm"
      />

      {gallery.length > 1 && (
        <div
          role="group"
          aria-label="Product preview images"
          className="grid grid-cols-4 gap-2.5 sm:grid-cols-5"
        >
          {gallery.map((url, index) => {
            const active = url === activeImage;
            return (
              <button
                key={url}
                type="button"
                aria-label={`View preview ${index + 1} of ${gallery.length}`}
                aria-pressed={active}
                onClick={() => setSelectedUrl(url)}
                className={cn(
                  "relative aspect-16/10 overflow-hidden rounded-xl border bg-muted transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                  active
                    ? "ring-2 ring-primary ring-offset-2 ring-offset-background"
                    : "opacity-75 hover:opacity-100"
                )}
              >
                <ProductImage
                  image={url}
                  category={category}
                  alt=""
                  decorative
                  className="size-full"
                  labelClassName="hidden"
                />
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
