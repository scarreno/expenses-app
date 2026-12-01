export const APP_HOME_PATH = "/home";
export const APP_ENTRY_PATH = "/dashboard";
export const ONBOARDING_PATH = "/onboarding";

/** Set by the proxy so server components can recover the requested path. */
export const REQUEST_PATH_HEADER = "x-pathname";

const PUBLIC_PREFIXES = ["/login", "/sign-up", "/api/receipts/upload-file"] as const;

export type RouteDecision =
  | { action: "allow" }
  | { action: "protect" }
  | { action: "redirect"; to: string };

function matchesPrefix(pathname: string, prefix: string) {
  return pathname === prefix || pathname.startsWith(`${prefix}/`);
}

export function isAuthPath(pathname: string) {
  return matchesPrefix(pathname, "/login") || matchesPrefix(pathname, "/sign-up");
}

export function isPublicPath(pathname: string) {
  if (pathname === "/") {
    return true;
  }

  return PUBLIC_PREFIXES.some((prefix) => matchesPrefix(pathname, prefix));
}

export function isClerkHandshake(
  pathname: string,
  searchParams: { has(name: string): boolean }
) {
  return (
    searchParams.has("__clerk_handshake") ||
    pathname.includes("/sso-callback") ||
    pathname.includes("/factor-")
  );
}

/**
 * Accepts an in-app path, or an absolute URL on the current origin.
 * Auth and onboarding URLs are rejected so they cannot redirect back into themselves.
 */
export function safeReturnPath(value: string | null, origin?: string): string | null {
  if (!value) {
    return null;
  }

  const trimmed = value.trim();

  if (!trimmed) {
    return null;
  }

  let path = trimmed;

  if (trimmed.startsWith("http://") || trimmed.startsWith("https://")) {
    try {
      const url = new URL(trimmed);

      if (!origin || url.origin !== origin) {
        return null;
      }

      path = `${url.pathname}${url.search}`;
    } catch {
      return null;
    }
  }

  if (!path.startsWith("/") || path.startsWith("//") || path.includes("\\")) {
    return null;
  }

  const pathname = path.split("?")[0];

  if (
    matchesPrefix(pathname, "/login") ||
    matchesPrefix(pathname, "/sign-up") ||
    matchesPrefix(pathname, "/onboarding")
  ) {
    return null;
  }

  return path;
}

function withReturnPath(path: string, returnPath: string | null) {
  if (!returnPath) {
    return path;
  }

  const params = new URLSearchParams({ redirect_url: returnPath });

  return `${path}?${params.toString()}`;
}

/**
 * Where the onboarding page sends a user after the database row exists.
 * Existing users land on the safe return path, or the dashboard.
 */
export function resolveOnboardingDestination(returnPath: string | null) {
  return returnPath ?? APP_ENTRY_PATH;
}

/**
 * Database-backed gate for authenticated application pages.
 * Incomplete users are sent through onboarding before those pages render.
 */
export function resolveOnboardingAccess(input: {
  pathname: string;
  hasCompletedOnboarding: boolean;
}): RouteDecision {
  if (input.hasCompletedOnboarding) {
    return { action: "allow" };
  }

  return {
    action: "redirect",
    to: withReturnPath(ONBOARDING_PATH, safeReturnPath(input.pathname)),
  };
}

/**
 * Edge route gate. It only knows the Clerk session.
 * Onboarding completion is decided later, where the database is available.
 */
export function resolveRouteAccess(input: {
  pathname: string;
  isSignedIn: boolean;
  returnPath: string | null;
  isHandshake: boolean;
}): RouteDecision {
  const { pathname, isSignedIn, returnPath, isHandshake } = input;

  if (isHandshake) {
    return { action: "allow" };
  }

  // Signed-in visitors must leave the auth screens. Onboarding provisions the
  // user, then continues to the safe return path or the dashboard.
  if (isSignedIn && isAuthPath(pathname)) {
    return { action: "redirect", to: withReturnPath(ONBOARDING_PATH, returnPath) };
  }

  if (!isPublicPath(pathname)) {
    return { action: "protect" };
  }

  return { action: "allow" };
}
