export class ApiError extends Error {
  constructor(message, status = 500, errors = null) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.errors = errors || [];
  }
}

/**
 * Small fetch wrapper for the Bechedaw API.
 * `path` is relative to `/api` (e.g. "/listings?page=1").
 * Next.js rewrites /api/* to the Express server, keeping auth cookies first-party.
 */
export async function api(path, { method = "GET", body, token, headers = {}, signal } = {}) {
  const isFormData = typeof FormData !== "undefined" && body instanceof FormData;
  const requestHeaders = { Accept: "application/json", ...headers };

  if (body !== undefined && !isFormData) requestHeaders["Content-Type"] = "application/json";
  if (token) requestHeaders.Authorization = `Bearer ${token}`;

  let response;
  try {
    response = await fetch(`/api${path}`, {
      method,
      headers: requestHeaders,
      body: body === undefined ? undefined : isFormData ? body : JSON.stringify(body),
      signal,
      cache: "no-store",
      credentials: "same-origin",
    });
  } catch (error) {
    if (error?.name === "AbortError") throw error;
    throw new ApiError("Cannot reach the Bechedaw server. Check your connection and try again.", 0);
  }

  const text = await response.text();
  let data = null;
  if (text) {
    try {
      data = JSON.parse(text);
    } catch {
      data = null;
    }
  }

  if (!response.ok) {
    throw new ApiError(data?.message || `Request failed (${response.status})`, response.status, data?.errors);
  }

  return data ?? {};
}

/** Turn server field errors into a `{ field: message }` lookup for forms. */
export function fieldErrors(error) {
  const map = {};
  if (Array.isArray(error?.errors)) {
    for (const item of error.errors) {
      if (item?.field && !map[item.field]) map[item.field] = item.message;
    }
  }
  return map;
}
