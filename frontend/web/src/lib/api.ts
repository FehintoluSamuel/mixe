/** Base URL for the ASP.NET Core API used by the temporary auth mockup. */
export const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://localhost:5131";

/** Default JSON headers for API requests. */
const jsonHeaders = {
  "Content-Type": "application/json",
};

/** Headers that satisfy the API's cookie-auth CSRF check. */
const csrfHeaders = {
  "X-Requested-With": "XMLHttpRequest",
};

/** Reads a JSON response body when present. */
async function readJson(response: Response): Promise<unknown> {
  const text = await response.text();
  if (!text) {
    return null;
  }

  try {
    return JSON.parse(text) as unknown;
  } catch {
    return text;
  }
}

/** Calls the API and returns the parsed payload with status metadata. */
export async function apiRequest<T>(
  path: string,
  init: RequestInit = {},
): Promise<{ ok: boolean; status: number; data: T | unknown }> {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    credentials: "include",
    ...init,
    headers: {
      ...(init.body ? jsonHeaders : {}),
      ...(init.headers ?? {}),
    },
  });

  return { ok: response.ok, status: response.status, data: await readJson(response) };
}

/** POST JSON to the API. */
export function postJson<T>(path: string, body: unknown, csrf = false) {
  return apiRequest<T>(path, {
    method: "POST",
    headers: csrf ? csrfHeaders : undefined,
    body: JSON.stringify(body),
  });
}

/** POST with no body (used by refresh/logout). */
export function postEmpty<T>(path: string, csrf = false) {
  return apiRequest<T>(path, {
    method: "POST",
    headers: csrf ? csrfHeaders : undefined,
  });
}

/** GET JSON from the API, optionally with a bearer token. */
export function getJson<T>(path: string, accessToken?: string) {
  return apiRequest<T>(path, {
    method: "GET",
    headers: accessToken ? { Authorization: `Bearer ${accessToken}` } : undefined,
  });
}
