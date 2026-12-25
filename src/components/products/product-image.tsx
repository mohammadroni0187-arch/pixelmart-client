"use client";

import { useState } from "react";

import { categoryArt } from "@/lib/category-art";
import { isValidImageUrl } from "@/lib/images";
import { cn } from "@/lib/utils";

export interface ProductImageProps {
  image?: string | null;
  category: string;
  alt: string;
  /**
   * `cover` fills the wrapper with the thumbnail (or the full category-art
   * cover); `compact` is a small square used in lists, showing either the
   * thumbnail or the category initial.
   */
  variant?: "cover" | "compact";
  /** Mark the visual as decorative (e.g. when the title is adjacent). */
  decorative?: boolean;
  /**
   * Optional product identifier used only to vary the fallback palette
   * between listings in the same category. Never changes real thumbnails.
   */
  seed?: string;
  /**
   * Render a decorative dashboard-window mockup on top of the fallback cover
   * (cover variant only). Real thumbnails, when available, always win.
   */
  mockup?: boolean;
  /** Wrapper sizing/shape classes. */
  className?: string;
  /** Override the fallback watermark/initial classes. */
  initialClassName?: string;
  /** Override the fallback label pill classes (cover variant only). */
  labelClassName?: string;
  /** Override the fallback pattern classes (cover variant only). */
  patternClassName?: string;
}

/**
 * Product thumbnail with a deterministic category-art fallback. Existing
 * products without an `image` (and any image that fails to load) render the
 * same category cover they always had; homepage cards can opt into seeded
 * cover palettes and a decorative dashboard mockup for a richer preview.
 */
export function ProductImage({
  image,
  category,
  alt,
  variant = "cover",
  decorative = false,
  seed,
  mockup = false,
  className,
  initialClassName,
  labelClassName,
  patternClassName,
}: ProductImageProps) {
  const art = categoryArt(category, seed);
  const [failedSrc, setFailedSrc] = useState<string | null>(null);

  const usableImage =
    typeof image === "string" && isValidImageUrl(image) ? image : null;
  const showImage = usableImage !== null && failedSrc !== usableImage;
  const a11yProps = decorative
    ? ({ "aria-hidden": true as const } as const)
    : {};

  const imageElement = showImage ? (
    // eslint-disable-next-line @next/next/no-img-element -- arbitrary seller-supplied image hosts
    <img
      src={usableImage}
      alt={decorative ? "" : alt}
      referrerPolicy="no-referrer"
      loading="lazy"
      className="absolute inset-0 size-full object-cover"
      onError={() => setFailedSrc(usableImage)}
    />
  ) : null;

  if (variant === "compact") {
    return (
      <span
        {...a11yProps}
        className={cn(
          "relative flex shrink-0 items-center justify-center overflow-hidden text-sm font-bold text-white shadow-inner",
          art.gradient,
          className
        )}
      >
        {showImage ? (
          imageElement
        ) : (
          <>
            <span className="absolute inset-0 bg-[radial-gradient(circle_at_25%_15%,rgba(255,255,255,0.45),transparent_55%)]" />
            <span className={cn("relative drop-shadow-sm", initialClassName)}>
              {art.initial}
            </span>
          </>
        )}
      </span>
    );
  }

  return (
    <div
      {...a11yProps}
      className={cn("relative overflow-hidden", art.gradient, className)}
    >
      {showImage ? (
        imageElement
      ) : (
        <>
          <span className="absolute inset-0 bg-[radial-gradient(circle_at_78%_18%,rgba(255,255,255,0.4),transparent_55%)]" />
          <span
            className={cn(
              "absolute inset-0 bg-[radial-gradient(rgba(255,255,255,0.22)_1px,transparent_1px)] opacity-50",
              patternClassName ?? "[background-size:14px_14px]"
            )}
          />
          {mockup ? (
            <span className="absolute inset-0 flex items-center justify-center p-3 sm:p-4">
              <span className="flex h-full w-full flex-col overflow-hidden rounded-lg border border-white/20 bg-[#080d26]/75 shadow-[0_18px_36px_-18px_rgba(2,6,23,0.85)] backdrop-blur-[1px]">
                <span className="flex h-5 shrink-0 items-center gap-1 border-b border-white/10 bg-white/10 px-2">
                  <span className="size-1.5 rounded-full bg-rose-400/90" />
                  <span className="size-1.5 rounded-full bg-amber-300/90" />
                  <span className="size-1.5 rounded-full bg-emerald-400/90" />
                  <span className="ml-auto h-1.5 w-10 rounded-full bg-white/20" />
                </span>
                <span className="flex min-h-0 flex-1 gap-1.5 p-1.5 sm:gap-2 sm:p-2">
                  <span className="hidden w-9 shrink-0 flex-col gap-1.5 rounded-md bg-white/[0.06] p-1.5 sm:flex">
                    <span className="h-1.5 w-full rounded-full bg-violet-400/80" />
                    <span className="h-1 w-3/4 rounded-full bg-white/25" />
                    <span className="h-1 w-2/3 rounded-full bg-white/15" />
                    <span className="h-1 w-3/4 rounded-full bg-white/15" />
                  </span>
                  <span className="flex min-w-0 flex-1 flex-col gap-1.5 sm:gap-2">
                    <span className="flex gap-1.5 sm:gap-2">
                      <span className="h-8 flex-1 rounded-md bg-linear-to-br from-violet-500/85 to-fuchsia-500/65 ring-1 ring-white/15 sm:h-9" />
                      <span className="h-8 flex-1 rounded-md bg-linear-to-br from-sky-500/80 to-blue-600/65 ring-1 ring-white/15 sm:h-9" />
                      <span className="h-8 flex-1 rounded-md bg-white/10 ring-1 ring-white/10 sm:h-9" />
                    </span>
                    <span className="flex min-h-0 flex-1 gap-1.5 sm:gap-2">
                      <span className="flex flex-1 flex-col justify-end gap-1 rounded-md bg-white/[0.07] p-1.5 ring-1 ring-white/10">
                        <span className="flex h-6 items-end gap-1 sm:h-7">
                          <span className="h-2/5 flex-1 rounded-sm bg-violet-400/70" />
                          <span className="h-3/4 flex-1 rounded-sm bg-indigo-400/75" />
                          <span className="h-1/2 flex-1 rounded-sm bg-fuchsia-400/70" />
                          <span className="h-full flex-1 rounded-sm bg-sky-400/75" />
                          <span className="h-3/5 flex-1 rounded-sm bg-violet-300/70" />
                        </span>
                      </span>
                      <span className="w-1/3 rounded-md bg-linear-to-t from-emerald-400/55 to-cyan-400/25 ring-1 ring-white/10" />
                    </span>
                  </span>
                </span>
              </span>
            </span>
          ) : (
            <>
              <span className="absolute inset-x-0 bottom-0 h-1/2 bg-linear-to-t from-black/45 to-transparent" />
              <span
                className={cn(
                  "absolute leading-none text-white/25 select-none",
                  initialClassName ?? "-right-4 -bottom-8 text-[7rem] font-black"
                )}
              >
                {art.initial}
              </span>
              <span
                className={
                  labelClassName ??
                  "absolute bottom-3 left-3 rounded-full bg-black/30 px-2.5 py-1 text-[11px] font-medium text-white backdrop-blur-sm"
                }
              >
                {art.label}
              </span>
            </>
          )}
        </>
      )}
    </div>
  );
}
