"use client";

import { useState } from "react";

import { isValidImageUrl } from "@/lib/images";
import { cn } from "@/lib/utils";

export interface UserAvatarProps {
  name: string;
  image?: string | null;
  /** Sizing/shape classes, e.g. `size-9`. */
  className?: string;
  /** Accessible label; defaults to the user's name. */
  alt?: string;
  /** Hide from assistive tech when the user's name is shown next to it. */
  decorative?: boolean;
}

function initialsFor(name: string): string {
  const parts = name
    .trim()
    .split(/\s+/)
    .filter(Boolean);

  if (parts.length === 0) return "?";
  if (parts.length === 1) return parts[0].charAt(0).toUpperCase();

  return `${parts[0].charAt(0)}${parts[parts.length - 1].charAt(0)}`.toUpperCase();
}

/**
 * User profile photo with an initials fallback. Falls back when no image is
 * set, the URL is invalid, or the image fails to load; a new URL retries.
 */
export function UserAvatar({
  name,
  image,
  className,
  alt,
  decorative = false,
}: UserAvatarProps) {
  const [failedSrc, setFailedSrc] = useState<string | null>(null);

  const usableImage =
    typeof image === "string" && isValidImageUrl(image) ? image : null;
  const showImage = usableImage !== null && failedSrc !== usableImage;
  const label = alt ?? name;

  return (
    <span
      aria-hidden={decorative ? true : undefined}
      className={cn(
        "relative inline-flex shrink-0 items-center justify-center overflow-hidden rounded-full bg-primary/10 text-xs font-semibold text-primary ring-1 ring-border select-none",
        className
      )}
    >
      {showImage ? (
        // eslint-disable-next-line @next/next/no-img-element -- arbitrary user-supplied image hosts
        <img
          src={usableImage}
          alt={decorative ? "" : label}
          referrerPolicy="no-referrer"
          className="size-full object-cover"
          onError={() => setFailedSrc(usableImage)}
        />
      ) : (
        <span
          aria-label={decorative ? undefined : label}
          role={decorative ? undefined : "img"}
          className="leading-none"
        >
          {initialsFor(name)}
        </span>
      )}
    </span>
  );
}
