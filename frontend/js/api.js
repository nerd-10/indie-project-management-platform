import { API_BASE_URL } from "./config.js";

export class ApiError extends Error {
  constructor(message, status, details = null) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.details = details;
  }
}

let token = null;
let unauthorizedHandler = () => {};

export function setUnauthorizedHandler(handler) {
  unauthorizedHandler =
    typeof handler === "function" ? handler : () => {};
}

export function setAccessToken(value) {
  token = value;
}

export function clearAccessToken() {
  token = null;
}

export function hasAccessToken() {
  return token !== null;
}

export async function request(path, options = {}) {
  const {
    method = "GET",
    body,
    headers = {},
  } = options;

  // Capture the token used by this particular request.
  const requestToken = token;

  const requestHeaders = new Headers(headers);

  if (body !== undefined) {
    requestHeaders.set("Content-Type", "application/json");
  }

  if (requestToken) {
    requestHeaders.set(
      "Authorization",
      `Bearer ${requestToken}`
    );
  }

  let response;

  try {
    response = await fetch(`${API_BASE_URL}${path}`, {
      method,
      headers: requestHeaders,
      body: body === undefined ? undefined : JSON.stringify(body),
    });
  } catch {
    throw new ApiError(
      "Could not reach the API. Check that the backend is running and that CORS is configured.",
      0
    );
  }

  if (response.status === 204) {
    return null;
  }

  const contentType = response.headers.get("content-type") || "";
  let payload = null;

  if (contentType.includes("application/json")) {
    try {
      payload = await response.json();
    } catch {
      throw new ApiError(
        "The API returned an unreadable JSON response.",
        response.status
      );
    }
  } else {
    const text = await response.text();
    payload = text ? { detail: text } : null;
  }

  // Only invalidate the session if this request used
  // the currently active token.
  if (
    response.status === 401 &&
    requestToken !== null &&
    token === requestToken
  ) {
    clearAccessToken();
    unauthorizedHandler();
  }

  if (!response.ok) {
    throw new ApiError(
      extractErrorMessage(payload, response.status),
      response.status,
      payload
    );
  }

  return payload;
}

function extractErrorMessage(payload, status) {
  if (typeof payload?.detail === "string") {
    return payload.detail;
  }

  if (Array.isArray(payload?.detail)) {
    return payload.detail
      .map((item) => item?.msg)
      .filter(Boolean)
      .join("; ") || `Request failed (${status}).`;
  }

  if (typeof payload?.message === "string") {
    return payload.message;
  }

  return `Request failed (${status}).`;
}

export function checkHealth() {
  return request("/health");
}
