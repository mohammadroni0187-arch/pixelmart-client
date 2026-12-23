import { API_URL } from "@/lib/api";
import { isAbortError, type Product } from "@/lib/products";

export interface CreatorProfile {
  id: string;
  name: string;
  image: string | null;
  bio: string | null;
  verified: boolean;
  publishedProductCount: number;
}

export async function fetchCreatorProfile(
  id: string,
  signal?: AbortSignal
): Promise<{ creator: CreatorProfile; products: Product[] }> {
  let response: Response;
  try {
    response = await fetch(
      `${API_URL}/api/products/creators/${encodeURIComponent(id)}`,
      { signal, cache: "no-store", headers: { Accept: "application/json" } }
    );
  } catch (cause) {
    if (isAbortError(cause)) throw cause;
    throw new Error(
      "Could not reach the PixelMart API. Make sure the server is running and try again."
    );
  }

  let payload: unknown;
  try {
    payload = await response.json();
  } catch {
    throw new Error("The server returned an unexpected response.");
  }
  if (response.status === 404) throw new Error("This creator profile could not be found.");
  if (!response.ok || typeof payload !== "object" || payload === null) {
    throw new Error(`Creator profile could not be loaded (status ${response.status}).`);
  }

  const data = payload as {
    success?: unknown;
    creator?: CreatorProfile;
    products?: Product[];
  };
  if (data.success !== true || !data.creator || !Array.isArray(data.products)) {
    throw new Error("The server returned an unexpected response.");
  }
  return { creator: data.creator, products: data.products };
}
