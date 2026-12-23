import { API_URL } from "@/lib/api";
import { isAbortError } from "@/lib/products";

export interface RecommendedProduct {
  _id: string;
  sellerId: string;
  title: string;
  category: string;
  price: number;
  image: string | null;
  tags: string[];
  averageRating: number;
  reviewCount: number;
  totalSales: number;
}

interface RecommendationResponse {
  success: boolean;
  message?: string;
  recommendations?: RecommendedProduct[];
}

export async function fetchRecommendations(
  query: string,
  signal?: AbortSignal
): Promise<RecommendationResponse> {
  let response: Response;
  try {
    response = await fetch(`${API_URL}/api/ai/recommend`, {
      method: "POST",
      signal,
      headers: {
        Accept: "application/json",
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ query, limit: 6 }),
    });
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

  if (typeof payload !== "object" || payload === null) {
    throw new Error("The server returned an unexpected response.");
  }
  const data = payload as RecommendationResponse;
  if (!response.ok || data.success !== true) {
    throw new Error(
      typeof data.message === "string"
        ? data.message
        : `Recommendations are unavailable (status ${response.status}).`
    );
  }
  if (!Array.isArray(data.recommendations)) {
    throw new Error("The server returned an unexpected response.");
  }
  return data;
}
