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
 * same category cover they always had.
 */
export function ProductImage({
  image,
  category,
  alt,
  variant = "cover",
  decorative = false,
  className,
  initialClassName,
  labelClassName,
  patternClassName,
}: ProductImageProps) {
  const art = categoryArt(category);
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
    </div>
  );
}
