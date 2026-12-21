/**
 * Shared client-side helpers for profile photos and product thumbnails.
 *
 * Uploads go to the PixelMart backend (`POST /api/uploads/avatar` or
 * `POST /api/uploads/product-thumbnail`), which holds the Cloudinary
 * credentials and uploads public images server-side. No credentials ever
 * reach the browser.
 */

const DEFAULT_API_URL = "http://localhost:5000";

const API_URL = (
  process.env.NEXT_PUBLIC_API_URL ?? DEFAULT_API_URL
).replace(/\/+$/, "");

export const MAX_IMAGE_BYTES = 5 * 1024 * 1024; // 5 MB
export const MAX_IMAGE_URL_LENGTH = 2048;

export const ALLOWED_IMAGE_MIME_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/gif",
] as const;

export const ALLOWED_IMAGE_EXTENSIONS = [
  ".jpg",
  ".jpeg",
  ".png",
  ".webp",
  ".gif",
] as const;

/** Value for `<input type="file" accept=...>`. */
export const IMAGE_FILE_ACCEPT = ALLOWED_IMAGE_MIME_TYPES.join(",");

export const IMAGE_TYPE_ERROR =
  "Unsupported file type. Allowed image types: JPG, PNG, WEBP, GIF.";
export const IMAGE_SIZE_ERROR = "Image is too large. Maximum allowed size is 5 MB.";

export type ImageUrlResult =
  | { ok: true; value: string | null }
  | { ok: false; message: string };

/**
 * Mirrors the server's `validateOptionalImageUrl`:
 * - blank input means "no image" (`null`);
 * - only absolute http(s) URLs with a real hostname are accepted;
 * - `javascript:`, `data:`, `blob:` and credentials in URLs are rejected.
 */
export function parseImageUrl(raw: string): ImageUrlResult {
  const trimmed = raw.trim();
  if (trimmed === "") return { ok: true, value: null };

  if (trimmed.length > MAX_IMAGE_URL_LENGTH) {
    return {
      ok: false,
      message: `Image URL must be at most ${MAX_IMAGE_URL_LENGTH} characters.`,
    };
  }

  let parsed: URL;
  try {
    parsed = new URL(trimmed);
  } catch {
    return { ok: false, message: "Enter a valid image URL (http or https)." };
  }

  if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
    return { ok: false, message: "Image URL must start with http:// or https://." };
  }

  if (!parsed.hostname || parsed.username !== "" || parsed.password !== "") {
    return { ok: false, message: "Enter a valid image URL (http or https)." };
  }

  if (!parsed.hostname.includes(".") && parsed.hostname !== "localhost") {
    return { ok: false, message: "Enter a valid image URL (http or https)." };
  }

  if (
    parsed.hostname.toLowerCase().endsWith("cloudinary.com") &&
    (parsed.pathname.includes("/authenticated/") ||
      parsed.pathname.includes("/private/") ||
      parsed.pathname.includes("/raw/"))
  ) {
    return {
      ok: false,
      message: "Private Cloudinary file URLs cannot be used as public images.",
    };
  }

  return { ok: true, value: parsed.href };
}

export function isValidImageUrl(raw: unknown): raw is string {
  if (typeof raw !== "string") return false;
  const result = parseImageUrl(raw);
  return result.ok && result.value !== null;
}

/** Returns a user-facing error message, or `null` when the file is acceptable. */
export function validateImageFile(file: File): string | null {
  const type = file.type.toLowerCase();
  if (!(ALLOWED_IMAGE_MIME_TYPES as readonly string[]).includes(type)) {
    return IMAGE_TYPE_ERROR;
  }
  if (file.size <= 0) return "The selected image is empty.";
  if (file.size > MAX_IMAGE_BYTES) return IMAGE_SIZE_ERROR;
  return null;
}

export type ImageUploadPurpose = "avatar" | "thumbnail";

const UPLOAD_PATHS: Record<ImageUploadPurpose, string> = {
  avatar: "/api/uploads/avatar",
  thumbnail: "/api/uploads/product-thumbnail",
};

export class ImageUploadError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "ImageUploadError";
  }
}

/**
 * Uploads an image to the backend (which stores it in Cloudinary as a public
 * image asset) and returns the secure hosted URL.
 */
export async function uploadImageFile(
  file: File,
  purpose: ImageUploadPurpose,
  options: { signal?: AbortSignal } = {}
): Promise<string> {
  const validationError = validateImageFile(file);
  if (validationError) throw new ImageUploadError(validationError);

  const form = new FormData();
  form.append("image", file);

  let response: Response;
  try {
    response = await fetch(`${API_URL}${UPLOAD_PATHS[purpose]}`, {
      method: "POST",
      credentials: "include",
      body: form,
      signal: options.signal,
    });
  } catch (cause) {
    if (cause instanceof DOMException && cause.name === "AbortError") {
      throw cause;
    }
    throw new ImageUploadError(
      "Couldn't reach PixelMart. Make sure the server is running and try again."
    );
  }

  let payload: unknown = null;
  try {
    payload = await response.json();
  } catch {
    // Handled below with a generic message.
  }

  const record =
    typeof payload === "object" && payload !== null
      ? (payload as { success?: unknown; url?: unknown; message?: unknown })
      : null;

  if (
    !response.ok ||
    record?.success !== true ||
    typeof record.url !== "string" ||
    !isValidImageUrl(record.url)
  ) {
    const message =
      typeof record?.message === "string" && record.message.trim()
        ? record.message.trim()
        : "Image upload failed. Please try again.";
    throw new ImageUploadError(message);
  }

  return record.url;
}
