import {
  request,
  setAccessToken,
  clearAccessToken,
  setUnauthorizedHandler,
} from "./api.js";

let currentUser = null;

setUnauthorizedHandler(() => {
  currentUser = null;
});

export async function login(credentials) {
  const tokenResponse = await request("/api/v1/auth/login", {
    method: "POST",
    body: credentials,
  });

  if (!tokenResponse?.access_token) {
    throw new Error("The login response did not contain an access token.");
  }

  setAccessToken(tokenResponse.access_token);

  try {
    currentUser = await getCurrentUser();
    return currentUser;
  } catch (error) {
    logout();
    throw error;
  }
}

export async function register(details) {
  return request("/api/v1/auth/register", {
    method: "POST",
    body: details,
  });
}

export async function getCurrentUser() {
  currentUser = await request("/api/v1/auth/me");
  return currentUser;
}

export function getUser() {
  return currentUser;
}

export function logout() {
  clearAccessToken();
  currentUser = null;
}
