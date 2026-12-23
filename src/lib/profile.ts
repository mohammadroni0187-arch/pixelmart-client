import { API_URL } from "@/lib/api";

export interface PrivateProfileFields {
  phone: string;
  bio: string;
}

async function profileRequest(
  method: "GET" | "PATCH",
  fields?: PrivateProfileFields
): Promise<PrivateProfileFields> {
  let response: Response;
  try {
    response = await fetch(`${API_URL}/api/me/profile`, {
      method,
      credentials: "include",
      cache: "no-store",
      headers: {
        Accept: "application/json",
        ...(fields ? { "Content-Type": "application/json" } : {}),
      },
      ...(fields ? { body: JSON.stringify(fields) } : {}),
    });
  } catch {
    throw new Error(
      "Could not reach PixelMart. Make sure the server is running and try again."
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
  const data = payload as {
    success?: unknown;
    message?: unknown;
    profile?: Partial<PrivateProfileFields>;
  };
  if (!response.ok || data.success !== true) {
    throw new Error(
      typeof data.message === "string"
        ? data.message
        : `Profile request failed (status ${response.status}).`
    );
  }
  if (method === "PATCH") {
    return {
      phone: fields?.phone ?? "",
      bio: fields?.bio ?? "",
    };
  }
  if (
    typeof data.profile?.phone !== "string" ||
    typeof data.profile.bio !== "string"
  ) {
    throw new Error("The server returned an unexpected response.");
  }
  return { phone: data.profile.phone, bio: data.profile.bio };
}

export function fetchPrivateProfile(): Promise<PrivateProfileFields> {
  return profileRequest("GET");
}

export function updatePrivateProfile(
  fields: PrivateProfileFields
): Promise<PrivateProfileFields> {
  return profileRequest("PATCH", fields);
}
